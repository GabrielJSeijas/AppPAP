import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { QueryPacientesDto } from './dto/query-pacientes.dto';
import { UpdatePacienteDto } from './dto/update-paciente.dto';

const PAGE_SIZE = 20;

const pacienteSelect = {
  id: true,
  nombre: true,
  edad: true,
  sexo: true,
  sectorVivienda: true,
  categoria: true,
  motivoConsulta: true,
  status: true,
  necesidades: true,
  sintomas: true,
  riesgoSuicida: true,
  campamentoId: true,
  psicologoId: true,
  createdAt: true,
  updatedAt: true,
  psicologo: { select: { id: true, nombre: true } },
  triajes: {
    select: {
      id: true,
      fecha: true,
      resultadoCalculado: true,
      resultadoFinal: true,
    },
    orderBy: { fecha: 'desc' as const },
    take: 1,
  },
} satisfies Prisma.PacienteSelect;

type PacienteConTriajes = Prisma.PacienteGetPayload<{
  select: typeof pacienteSelect;
}>;

function withSemaforo(paciente: PacienteConTriajes) {
  const { triajes, ...rest } = paciente;
  const [ultimoTriaje] = triajes;
  return {
    ...rest,
    ultimoTriaje: ultimoTriaje ?? null,
    semaforo: ultimoTriaje?.resultadoFinal ?? null,
  };
}

@Injectable()
export class PacientesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePacienteDto, currentUser: AuthenticatedUser) {
    const psicologo = currentUser.psicologo;
    if (!psicologo) {
      throw new ForbiddenException(
        'Solo un psicólogo puede registrar pacientes',
      );
    }
    if (!psicologo.campamentoId) {
      throw new ForbiddenException('Tu perfil no tiene un campamento asignado');
    }

    const paciente = await this.prisma.paciente.create({
      data: {
        nombre: dto.nombre,
        edad: dto.edad,
        sexo: dto.sexo,
        sectorVivienda: dto.sectorVivienda,
        categoria: dto.categoria,
        motivoConsulta: dto.motivoConsulta,
        status: dto.status,
        necesidades: dto.necesidades,
        sintomas: dto.sintomas,
        riesgoSuicida: dto.riesgoSuicida,
        campamento: { connect: { id: psicologo.campamentoId } },
        psicologo: { connect: { id: psicologo.id } },
      },
      select: pacienteSelect,
    });

    return withSemaforo(paciente);
  }

  async findAll(query: QueryPacientesDto, currentUser: AuthenticatedUser) {
    const page = query.page ?? 1;
    const where: Prisma.PacienteWhereInput = {};

    if (currentUser.role === Role.PSICOLOGO) {
      if (!currentUser.psicologo) {
        throw new ForbiddenException(
          'Tu usuario no tiene un perfil de psicólogo asociado',
        );
      }
      where.psicologoId = currentUser.psicologo.id;
    } else if (currentUser.role === Role.SUPERVISOR) {
      if (!currentUser.psicologo?.campamentoId) {
        throw new ForbiddenException(
          'Tu perfil no tiene un campamento asignado',
        );
      }
      where.campamentoId = currentUser.psicologo.campamentoId;
    }

    if (query.search) {
      where.nombre = { contains: query.search, mode: 'insensitive' };
    }
    if (query.categoria) {
      where.categoria = query.categoria;
    }
    if (query.status) {
      where.status = query.status;
    }

    const [pacientes, total] = await this.prisma.$transaction([
      this.prisma.paciente.findMany({
        where,
        select: pacienteSelect,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.prisma.paciente.count({ where }),
    ]);

    let data = pacientes.map(withSemaforo);

    // El filtro por semáforo depende del último Triaje de cada paciente.
    // Se aplica en memoria porque todavía no existe el módulo de Triaje
    // (nadie tiene triajes cargados aún); cuando lo construyamos conviene
    // moverlo a la consulta para no romper la paginación con datasets grandes.
    if (query.semaforo) {
      data = data.filter((p) => p.semaforo === query.semaforo);
    }

    return {
      data,
      meta: {
        total,
        page,
        pageSize: PAGE_SIZE,
        totalPages: Math.ceil(total / PAGE_SIZE),
      },
    };
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    const paciente = await this.prisma.paciente.findUnique({
      where: { id },
      select: pacienteSelect,
    });

    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }

    this.ensureCanAccess(paciente, currentUser);

    return withSemaforo(paciente);
  }

  async update(
    id: string,
    dto: UpdatePacienteDto,
    currentUser: AuthenticatedUser,
  ) {
    const existing = await this.prisma.paciente.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Paciente no encontrado');
    }

    this.ensureCanAccess(existing, currentUser);

    const paciente = await this.prisma.paciente.update({
      where: { id },
      data: dto,
      select: pacienteSelect,
    });

    return withSemaforo(paciente);
  }

  private ensureCanAccess(
    paciente: { psicologoId: string; campamentoId: string },
    currentUser: AuthenticatedUser,
  ) {
    if (currentUser.psicologo?.id === paciente.psicologoId) return;
    if (currentUser.role === Role.ADMIN) return;
    if (
      currentUser.role === Role.SUPERVISOR &&
      paciente.campamentoId === currentUser.psicologo?.campamentoId
    ) {
      return;
    }

    throw new ForbiddenException('No tienes permiso para ver este paciente');
  }
}
