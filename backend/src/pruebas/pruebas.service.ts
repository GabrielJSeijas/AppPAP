import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { ConfirmPruebaDto } from './dto/confirm-prueba.dto';
import { PresignedUploadDto } from './dto/presigned-upload.dto';
import { R2Service } from './r2.service';

@Injectable()
export class PruebasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async createPresignedUpload(
    pacienteId: string,
    dto: PresignedUploadDto,
    currentUser: AuthenticatedUser,
  ) {
    const paciente = await this.findPacienteOrThrow(pacienteId);
    this.ensureIsTerapeutaResponsable(paciente, currentUser);

    const storageKey = this.buildStorageKey(pacienteId, dto.filename);
    const uploadUrl = await this.r2Service.getUploadUrl(
      storageKey,
      dto.mimeType,
    );

    return { uploadUrl, storageKey };
  }

  async create(
    pacienteId: string,
    dto: ConfirmPruebaDto,
    currentUser: AuthenticatedUser,
  ) {
    const paciente = await this.findPacienteOrThrow(pacienteId);
    const psicologoId = this.ensureIsTerapeutaResponsable(
      paciente,
      currentUser,
    );

    return this.prisma.pruebaProyectiva.create({
      data: {
        titulo: dto.titulo,
        tipo: dto.tipo,
        storageKey: dto.storageKey,
        mimeType: dto.mimeType,
        sizeBytes: dto.sizeBytes,
        paciente: { connect: { id: pacienteId } },
        terapeuta: { connect: { id: psicologoId } },
      },
    });
  }

  async findAllForPaciente(pacienteId: string, currentUser: AuthenticatedUser) {
    const paciente = await this.findPacienteOrThrow(pacienteId);
    await this.ensureCanView(paciente, currentUser);

    return this.prisma.pruebaProyectiva.findMany({
      where: { pacienteId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDownloadUrl(id: string, currentUser: AuthenticatedUser) {
    const prueba = await this.prisma.pruebaProyectiva.findUnique({
      where: { id },
      include: { paciente: true },
    });
    if (!prueba) {
      throw new NotFoundException('Prueba no encontrada');
    }

    await this.ensureCanView(prueba.paciente, currentUser);

    const downloadUrl = await this.r2Service.getDownloadUrl(prueba.storageKey);
    return { downloadUrl };
  }

  private async findPacienteOrThrow(pacienteId: string) {
    const paciente = await this.prisma.paciente.findUnique({
      where: { id: pacienteId },
    });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return paciente;
  }

  private ensureIsTerapeutaResponsable(
    paciente: { psicologoId: string },
    currentUser: AuthenticatedUser,
  ): string {
    const psicologoId = currentUser.psicologo?.id;
    if (!psicologoId || psicologoId !== paciente.psicologoId) {
      throw new ForbiddenException(
        'Solo el terapeuta responsable puede cargar pruebas de este paciente',
      );
    }
    return psicologoId;
  }

  // Acceso de solo lectura: el terapeuta responsable o su supervisor directo
  // de equipo (Role.SUPERVISOR + Psicologo.supervisorId), según el schema:
  // "SUPERVISOR: ve pruebas proyectivas de su equipo". No se habilita acceso
  // de ADMIN acá a propósito: el contrato limita esta pantalla a esos dos roles.
  private async ensureCanView(
    paciente: { psicologoId: string },
    currentUser: AuthenticatedUser,
  ) {
    const psicologo = currentUser.psicologo;
    if (!psicologo) {
      throw new ForbiddenException('No tienes permiso para ver estas pruebas');
    }

    if (psicologo.id === paciente.psicologoId) {
      return;
    }

    if (currentUser.role === Role.SUPERVISOR) {
      const terapeuta = await this.prisma.psicologo.findUnique({
        where: { id: paciente.psicologoId },
        select: { supervisorId: true },
      });
      if (terapeuta?.supervisorId === psicologo.id) {
        return;
      }
    }

    throw new ForbiddenException('No tienes permiso para ver estas pruebas');
  }

  private buildStorageKey(pacienteId: string, filename: string) {
    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    return `pruebas/${pacienteId}/${randomUUID()}-${safeFilename}`;
  }
}
