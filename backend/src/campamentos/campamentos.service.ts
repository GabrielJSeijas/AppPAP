import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CampamentosService {
  constructor(private readonly prisma: PrismaService) {}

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
}
