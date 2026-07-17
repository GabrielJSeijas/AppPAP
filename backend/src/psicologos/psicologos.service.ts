import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CreatePsicologoDto } from './dto/create-psicologo.dto';
import { UpdatePsicologoDto } from './dto/update-psicologo.dto';
import { UpdateRolePsicologoDto } from './dto/update-role-psicologo.dto';

const SALT_ROUNDS = 10;

const psicologoSelect = {
  id: true,
  nombre: true,
  titulo: true,
  numeroPsicologo: true,
  cedula: true,
  especializacion: true,
  comision: true,
  campamentoId: true,
  supervisorId: true,
  user: {
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
    },
  },
} satisfies Prisma.PsicologoSelect;

@Injectable()
export class PsicologosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePsicologoDto) {
    const role = dto.role ?? Role.PSICOLOGO;

    if (!dto.campamentoId && role !== Role.ADMIN) {
      throw new BadRequestException(
        'Debes asignar un campamento para este rol',
      );
    }

    if (dto.campamentoId) {
      await this.ensureCampamentoExists(dto.campamentoId);
    }

    if (dto.supervisorId) {
      await this.ensureSupervisorExists(dto.supervisorId);
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);

    try {
      return await this.prisma.psicologo.create({
        data: {
          nombre: dto.nombre,
          titulo: dto.titulo,
          numeroPsicologo: dto.numeroPsicologo,
          cedula: dto.cedula,
          especializacion: dto.especializacion,
          comision: dto.comision,
          ...(dto.campamentoId && {
            campamento: { connect: { id: dto.campamentoId } },
          }),
          ...(dto.supervisorId && {
            supervisor: { connect: { id: dto.supervisorId } },
          }),
          user: {
            create: {
              email: dto.email,
              passwordHash,
              role,
            },
          },
        },
        select: psicologoSelect,
      });
    } catch (error) {
      throw this.mapUniqueConstraintError(error);
    }
  }

  findAll(currentUser: AuthenticatedUser) {
    const where: Prisma.PsicologoWhereInput = {};

    if (currentUser.role === Role.SUPERVISOR) {
      if (!currentUser.psicologo?.campamentoId) {
        throw new ForbiddenException(
          'Tu perfil no tiene un campamento asignado',
        );
      }
      where.campamentoId = currentUser.psicologo.campamentoId;
    }

    return this.prisma.psicologo.findMany({
      where,
      select: psicologoSelect,
      orderBy: { nombre: 'asc' },
    });
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    const psicologo = await this.prisma.psicologo.findUnique({
      where: { id },
      select: psicologoSelect,
    });

    if (!psicologo) {
      throw new NotFoundException('Psicólogo no encontrado');
    }

    this.ensureCanView(psicologo, currentUser);

    return psicologo;
  }

  async update(
    id: string,
    dto: UpdatePsicologoDto,
    currentUser: AuthenticatedUser,
  ) {
    const existing = await this.prisma.psicologo.findUnique({
      where: { id },
      include: { user: { select: { role: true } } },
    });
    if (!existing) {
      throw new NotFoundException('Psicólogo no encontrado');
    }

    const isOwnProfile = currentUser.psicologo?.id === id;
    const isAdmin = currentUser.role === Role.ADMIN;
    const isSupervisorDeSuEquipo =
      currentUser.role === Role.SUPERVISOR &&
      existing.user.role === Role.PSICOLOGO &&
      existing.campamentoId !== null &&
      existing.campamentoId === currentUser.psicologo?.campamentoId;

    if (!isOwnProfile && !isAdmin && !isSupervisorDeSuEquipo) {
      throw new ForbiddenException('No tenés permiso para editar este perfil');
    }

    if (dto.supervisorId) {
      await this.ensureSupervisorExists(dto.supervisorId);
    }

    try {
      return await this.prisma.psicologo.update({
        where: { id },
        data: dto,
        select: psicologoSelect,
      });
    } catch (error) {
      throw this.mapUniqueConstraintError(error);
    }
  }

  async changeRole(
    id: string,
    dto: UpdateRolePsicologoDto,
    currentUser: AuthenticatedUser,
  ) {
    const psicologo = await this.prisma.psicologo.findUnique({
      where: { id },
    });
    if (!psicologo) {
      throw new NotFoundException('Psicólogo no encontrado');
    }

    if (psicologo.userId === currentUser.id) {
      throw new ForbiddenException('No podés cambiar tu propio rol');
    }

    await this.prisma.user.update({
      where: { id: psicologo.userId },
      data: { role: dto.role },
    });

    return this.prisma.psicologo.findUniqueOrThrow({
      where: { id },
      select: psicologoSelect,
    });
  }

  private ensureCanView(
    target: { id: string; campamentoId: string | null },
    currentUser: AuthenticatedUser,
  ) {
    if (currentUser.role === Role.ADMIN) return;

    if (currentUser.role === Role.SUPERVISOR) {
      if (
        target.campamentoId &&
        target.campamentoId === currentUser.psicologo?.campamentoId
      ) {
        return;
      }
      throw new ForbiddenException(
        'No tenés permiso para ver este psicólogo',
      );
    }

    if (currentUser.psicologo?.id === target.id) return;

    throw new ForbiddenException('No tenés permiso para ver este psicólogo');
  }

  private async ensureCampamentoExists(campamentoId: string) {
    const campamento = await this.prisma.campamento.findUnique({
      where: { id: campamentoId },
    });
    if (!campamento) {
      throw new NotFoundException('El campamento indicado no existe');
    }
  }

  private async ensureSupervisorExists(supervisorId: string) {
    const supervisor = await this.prisma.psicologo.findUnique({
      where: { id: supervisorId },
    });
    if (!supervisor) {
      throw new NotFoundException('El supervisor indicado no existe');
    }
  }

  private mapUniqueConstraintError(error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const target = (error.meta?.target as string[] | undefined)?.join(', ');
      return new ConflictException(
        `Ya existe un registro con ese ${target ?? 'valor'}`,
      );
    }
    return error;
  }
}
