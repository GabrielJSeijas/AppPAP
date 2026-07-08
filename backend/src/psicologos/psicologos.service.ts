import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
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
    select: { id: true, email: true, role: true, isActive: true },
  },
} satisfies Prisma.PsicologoSelect;

@Injectable()
export class PsicologosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePsicologoDto) {
    const campamento = await this.prisma.campamento.findFirst();
    if (!campamento) {
      throw new InternalServerErrorException(
        'No hay ningún campamento configurado en el sistema. Contactá al equipo técnico.',
      );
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
          campamento: { connect: { id: campamento.id } },
          ...(dto.supervisorId && {
            supervisor: { connect: { id: dto.supervisorId } },
          }),
          user: {
            create: {
              email: dto.email,
              passwordHash,
              role: dto.role ?? Role.PSICOLOGO,
            },
          },
        },
        select: psicologoSelect,
      });
    } catch (error) {
      throw this.mapUniqueConstraintError(error);
    }
  }

  findAll() {
    return this.prisma.psicologo.findMany({
      select: psicologoSelect,
      orderBy: { nombre: 'asc' },
    });
  }

  async findOne(id: string) {
    const psicologo = await this.prisma.psicologo.findUnique({
      where: { id },
      select: psicologoSelect,
    });

    if (!psicologo) {
      throw new NotFoundException('Psicólogo no encontrado');
    }

    return psicologo;
  }

  async update(
    id: string,
    dto: UpdatePsicologoDto,
    currentUser: AuthenticatedUser,
  ) {
    const isOwnProfile = currentUser.psicologo?.id === id;
    const isAdmin = currentUser.role === Role.ADMIN;

    if (!isOwnProfile && !isAdmin) {
      throw new ForbiddenException('Solo podés editar tu propio perfil');
    }

    const existing = await this.prisma.psicologo.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Psicólogo no encontrado');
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
