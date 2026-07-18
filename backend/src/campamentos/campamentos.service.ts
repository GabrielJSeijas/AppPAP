import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCampamentoDto } from './dto/create-campamento.dto';
import { UpdateCampamentoDto } from './dto/update-campamento.dto';

@Injectable()
export class CampamentosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCampamentoDto) {
    try {
      return await this.prisma.campamento.create({
        data: { nombre: dto.nombre, sector: dto.sector },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Ya existe un campamento con ese nombre');
      }
      throw error;
    }
  }

  async findAll() {
    const campamentos = await this.prisma.campamento.findMany({
      select: {
        id: true,
        nombre: true,
        sector: true,
        createdAt: true,
        _count: { select: { psicologos: true, pacientes: true } },
      },
      orderBy: { nombre: 'asc' },
    });

    return campamentos.map(({ _count, ...campamento }) => ({
      ...campamento,
      psicologosCount: _count.psicologos,
      pacientesCount: _count.pacientes,
    }));
  }

  async update(id: string, dto: UpdateCampamentoDto) {
    const campamento = await this.prisma.campamento.findUnique({
      where: { id },
    });
    if (!campamento) {
      throw new NotFoundException('Campamento no encontrado');
    }

    try {
      return await this.prisma.campamento.update({
        where: { id },
        data: { nombre: dto.nombre, sector: dto.sector },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Ya existe un campamento con ese nombre');
      }
      throw error;
    }
  }
}
