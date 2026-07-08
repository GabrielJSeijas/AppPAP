import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  ResultadoTriaje,
  Role,
  TipoCuestionario,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CreateTriajeDto } from './dto/create-triaje.dto';
import { OverrideTriajeDto } from './dto/override-triaje.dto';
import { scoreAdultos } from './scoring/adultos-scoring';
import { scoreNna } from './scoring/nna-scoring';
import { isRespuestasAdultos, isRespuestasNna } from './scoring/types';
import type { ScoringResult } from './scoring/types';

@Injectable()
export class TriajesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    pacienteId: string,
    dto: CreateTriajeDto,
    currentUser: AuthenticatedUser,
  ) {
    const paciente = await this.prisma.paciente.findUnique({
      where: { id: pacienteId },
    });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }

    const psicologo = currentUser.psicologo;
    const isOwnPaciente = psicologo?.id === paciente.psicologoId;
    const isAdmin = currentUser.role === Role.ADMIN;
    if (!isOwnPaciente && !isAdmin) {
      throw new ForbiddenException(
        'Solo el psicólogo a cargo puede aplicar un triaje a este paciente',
      );
    }
    // ADMIN puede aplicar el triaje a cualquier paciente; si no tiene perfil
    // de psicólogo propio, el triaje queda registrado a nombre del psicólogo
    // asignado al paciente.
    const psicologoIdTriaje = psicologo?.id ?? paciente.psicologoId;

    const resultado = this.calcularResultado(dto);

    const derivadoA =
      typeof dto.respuestas.derivadoA === 'string'
        ? dto.respuestas.derivadoA
        : null;

    const triaje = await this.prisma.triaje.create({
      data: {
        tipo: dto.tipo,
        respuestas: dto.respuestas as Prisma.InputJsonValue,
        scoreDepresion: resultado.scoreDepresion,
        scoreAnsiedad: resultado.scoreAnsiedad,
        scoreTrauma: resultado.scoreTrauma,
        interferencia: resultado.interferencia,
        termometro: resultado.termometro,
        resultadoCalculado: resultado.resultado,
        resultadoFinal: resultado.resultado,
        derivadoA,
        paciente: { connect: { id: pacienteId } },
        psicologo: { connect: { id: psicologoIdTriaje } },
      },
    });

    if (triaje.resultadoCalculado === ResultadoTriaje.ROJO) {
      await this.prisma.alerta.create({
        data: {
          triaje: { connect: { id: triaje.id } },
          mensaje: `Triaje ROJO para el paciente ${paciente.nombre}`,
        },
      });
    }

    return triaje;
  }

  async findAllForPaciente(pacienteId: string, currentUser: AuthenticatedUser) {
    const paciente = await this.prisma.paciente.findUnique({
      where: { id: pacienteId },
    });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }
    this.ensureCanAccess(paciente, currentUser);

    return this.prisma.triaje.findMany({
      where: { pacienteId },
      orderBy: { fecha: 'desc' },
    });
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    const triaje = await this.prisma.triaje.findUnique({ where: { id } });
    if (!triaje) {
      throw new NotFoundException('Triaje no encontrado');
    }

    const paciente = await this.prisma.paciente.findUniqueOrThrow({
      where: { id: triaje.pacienteId },
    });
    this.ensureCanAccess(paciente, currentUser);

    return triaje;
  }

  async override(
    id: string,
    dto: OverrideTriajeDto,
    currentUser: AuthenticatedUser,
  ) {
    const triaje = await this.prisma.triaje.findUnique({
      where: { id },
      include: { paciente: true },
    });
    if (!triaje) {
      throw new NotFoundException('Triaje no encontrado');
    }

    const isOwnPaciente =
      currentUser.psicologo?.id === triaje.paciente.psicologoId;
    const isAdmin = currentUser.role === Role.ADMIN;
    if (!isOwnPaciente && !isAdmin) {
      throw new ForbiddenException(
        'Solo el psicólogo a cargo puede modificar el resultado de este triaje',
      );
    }

    const actualizado = await this.prisma.triaje.update({
      where: { id },
      data: {
        resultadoFinal: dto.resultadoFinal,
        notasOverride: dto.notasOverride,
        overrideManual: true,
      },
    });

    if (dto.resultadoFinal === ResultadoTriaje.ROJO) {
      const alertaExistente = await this.prisma.alerta.findFirst({
        where: { triajeId: id },
      });
      if (!alertaExistente) {
        await this.prisma.alerta.create({
          data: {
            triaje: { connect: { id } },
            mensaje: `Triaje ROJO (override manual) para el paciente ${triaje.paciente.nombre}`,
          },
        });
      }
    }

    return actualizado;
  }

  private calcularResultado(dto: CreateTriajeDto): ScoringResult {
    if (dto.tipo === TipoCuestionario.ADULTOS) {
      if (!isRespuestasAdultos(dto.respuestas)) {
        throw new BadRequestException(
          'El formato de "respuestas" no corresponde al Cuestionario A (Adultos)',
        );
      }
      return scoreAdultos(dto.respuestas);
    }

    if (!isRespuestasNna(dto.respuestas)) {
      throw new BadRequestException(
        'El formato de "respuestas" no corresponde al Cuestionario B (NNA)',
      );
    }
    return scoreNna(dto.respuestas);
  }

  private ensureCanAccess(
    paciente: { psicologoId: string },
    currentUser: AuthenticatedUser,
  ) {
    const isOwnPaciente = currentUser.psicologo?.id === paciente.psicologoId;
    const isStaff =
      currentUser.role === Role.ADMIN || currentUser.role === Role.SUPERVISOR;

    if (!isOwnPaciente && !isStaff) {
      throw new ForbiddenException('No tienes permiso para ver este triaje');
    }
  }
}
