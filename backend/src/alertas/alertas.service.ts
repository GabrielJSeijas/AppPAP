import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { QueryAlertasDto } from './dto/query-alertas.dto';

const alertaSelect = {
  id: true,
  mensaje: true,
  emailEnviado: true,
  atendida: true,
  atendidaEn: true,
  createdAt: true,
  triaje: {
    select: {
      id: true,
      tipo: true,
      resultadoCalculado: true,
      resultadoFinal: true,
      fecha: true,
      paciente: {
        select: {
          id: true,
          nombre: true,
          categoria: true,
        },
      },
    },
  },
} satisfies Prisma.AlertaSelect;

@Injectable()
export class AlertasService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: QueryAlertasDto) {
    const where: Prisma.AlertaWhereInput = {
      ...(query.atendida !== undefined && { atendida: query.atendida }),
    };

    return this.prisma.alerta.findMany({
      where,
      select: alertaSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async atender(id: string) {
    const alerta = await this.prisma.alerta.findUnique({ where: { id } });
    if (!alerta) {
      throw new NotFoundException('Alerta no encontrada');
    }

    return this.prisma.alerta.update({
      where: { id },
      data: { atendida: true, atendidaEn: new Date() },
      select: alertaSelect,
    });
  }
}
