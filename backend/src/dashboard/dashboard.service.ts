import { ForbiddenException, Injectable } from '@nestjs/common';
import {
  Categoria,
  Prisma,
  ResultadoTriaje,
  Role,
  Sexo,
  Sintoma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { QueryDashboardDto } from './dto/query-dashboard.dto';

const pacienteStatsSelect = {
  edad: true,
  sexo: true,
  categoria: true,
  motivoConsulta: true,
  sintomas: true,
  riesgoSuicida: true,
  triajes: {
    select: { resultadoFinal: true },
    orderBy: { fecha: 'desc' as const },
    take: 1,
  },
} satisfies Prisma.PacienteSelect;

type PacienteStats = Prisma.PacienteGetPayload<{
  select: typeof pacienteStatsSelect;
}>;

const triajeRangoSelect = {
  pacienteId: true,
  paciente: { select: { categoria: true } },
} satisfies Prisma.TriajeSelect;

type TriajeRango = Prisma.TriajeGetPayload<{
  select: typeof triajeRangoSelect;
}>;

// Rangos de edad usados para el gráfico de distribución. No hay un estándar
// definido en el contrato, así que se eligieron cortes razonables para la
// demografía de un campamento (se pueden ajustar si el frontend pide otros).
const EDAD_RANGOS = [
  { rango: '0-10', min: 0, max: 10 },
  { rango: '11-17', min: 11, max: 17 },
  { rango: '18-30', min: 18, max: 30 },
  { rango: '31-50', min: 31, max: 50 },
  { rango: '51-65', min: 51, max: 65 },
  { rango: '66+', min: 66, max: Infinity },
];

const TOP_MOTIVOS = 10;

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(query: QueryDashboardDto, currentUser: AuthenticatedUser) {
    const { desde, hasta } = this.resolveRango(query);
    const psicologoId = this.resolvePsicologoId(currentUser);
    const campamentoId = this.resolveCampamentoId(query, currentUser);

    const pacienteWhere: Prisma.PacienteWhereInput = {
      ...(psicologoId ? { psicologoId } : {}),
      ...(campamentoId ? { campamentoId } : {}),
    };

    const [
      campamento,
      psicologosActivos,
      pacientes,
      triajesEnRango,
      atencionesDiarias,
      alertas,
    ] = await Promise.all([
      campamentoId
        ? this.prisma.campamento.findUnique({ where: { id: campamentoId } })
        : Promise.resolve(null),
      this.prisma.psicologo.count({
        where: {
          user: { isActive: true },
          ...(campamentoId ? { campamentoId } : {}),
        },
      }),
      this.prisma.paciente.findMany({
        where: pacienteWhere,
        select: pacienteStatsSelect,
      }),
      this.prisma.triaje.findMany({
        where: {
          fecha: { gte: desde, lte: hasta },
          ...(Object.keys(pacienteWhere).length > 0
            ? { paciente: pacienteWhere }
            : {}),
        },
        select: triajeRangoSelect,
      }),
      this.getAtencionesDiarias(pacienteWhere),
      this.getAlertas(pacienteWhere),
    ]);

    return {
      campamento: campamento?.nombre ?? null,
      psicologosActivos,
      atendidosHoy: this.contarAtendidos(triajesEnRango),
      totalPacientes: pacientes.length,
      distribucionEdades: this.distribuirEdades(pacientes),
      distribucionSexo: this.contarPorSexo(pacientes),
      motivosConsulta: this.contarMotivos(pacientes),
      sintomasFrecuentes: this.contarSintomas(pacientes),
      riesgoSuicida: this.contarRiesgoSuicida(pacientes),
      semaforo: this.contarSemaforo(pacientes),
      atencionesDiarias,
      alertas,
    };
  }

  private resolvePsicologoId(currentUser: AuthenticatedUser) {
    if (currentUser.role !== Role.PSICOLOGO) return null;

    if (!currentUser.psicologo) {
      throw new ForbiddenException('Tu usuario no tiene un perfil de psicólogo asociado');
    }

    return currentUser.psicologo.id;
  }

  private resolveCampamentoId(
    query: QueryDashboardDto,
    currentUser: AuthenticatedUser,
  ) {
    if (currentUser.role === Role.SUPERVISOR) {
      if (!currentUser.psicologo?.campamentoId) {
        throw new ForbiddenException(
          'Tu perfil no tiene un campamento asignado',
        );
      }
      return currentUser.psicologo.campamentoId;
    }

    if (currentUser.role === Role.ADMIN) {
      return query.campamentoId ?? null;
    }

    // PSICOLOGO ya queda acotado por psicologoId; usamos su campamento
    // solo para mostrar el nombre en el encabezado del dashboard.
    return currentUser.psicologo?.campamentoId ?? null;
  }

  private resolveRango(query: QueryDashboardDto) {
    const desde = query.desde ? new Date(query.desde) : this.inicioDeHoy();
    const hasta = query.hasta ? new Date(query.hasta) : this.finDeHoy();
    return { desde, hasta };
  }

  private inicioDeHoy() {
    const hoy = new Date();
    hoy.setUTCHours(0, 0, 0, 0);
    return hoy;
  }

  private finDeHoy() {
    const hoy = new Date();
    hoy.setUTCHours(23, 59, 59, 999);
    return hoy;
  }

  private contarAtendidos(triajes: TriajeRango[]) {
    const vistos = new Set<string>();
    const conteo = { ninos: 0, adolescentes: 0, adultos: 0, personal: 0 };

    for (const triaje of triajes) {
      if (vistos.has(triaje.pacienteId)) continue;
      vistos.add(triaje.pacienteId);

      switch (triaje.paciente.categoria) {
        case Categoria.NINO:
          conteo.ninos += 1;
          break;
        case Categoria.ADOLESCENTE:
          conteo.adolescentes += 1;
          break;
        case Categoria.ADULTO:
          conteo.adultos += 1;
          break;
        case Categoria.PERSONAL:
          conteo.personal += 1;
          break;
      }
    }

    return conteo;
  }

  private distribuirEdades(pacientes: PacienteStats[]) {
    return EDAD_RANGOS.map(({ rango, min, max }) => ({
      rango,
      count: pacientes.filter((p) => p.edad >= min && p.edad <= max).length,
    }));
  }

  private contarPorSexo(pacientes: PacienteStats[]) {
    const conteo: Record<Sexo, number> = { FEMENINO: 0, MASCULINO: 0 };
    for (const p of pacientes) {
      conteo[p.sexo] += 1;
    }
    return conteo;
  }

  private contarMotivos(pacientes: PacienteStats[]) {
    const conteo = new Map<string, number>();
    for (const p of pacientes) {
      conteo.set(p.motivoConsulta, (conteo.get(p.motivoConsulta) ?? 0) + 1);
    }

    return [...conteo.entries()]
      .map(([motivo, count]) => ({ motivo, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, TOP_MOTIVOS);
  }

  private contarSintomas(pacientes: PacienteStats[]) {
    const conteo = Object.fromEntries(
      Object.values(Sintoma).map((sintoma) => [sintoma, 0]),
    ) as Record<Sintoma, number>;

    for (const p of pacientes) {
      for (const sintoma of p.sintomas) {
        conteo[sintoma] += 1;
      }
    }

    return Object.entries(conteo)
      .map(([sintoma, count]) => ({ sintoma: sintoma as Sintoma, count }))
      .sort((a, b) => b.count - a.count);
  }

  private contarRiesgoSuicida(pacientes: PacienteStats[]) {
    const enRiesgo = pacientes.filter((p) => p.riesgoSuicida);
    const adultos = enRiesgo.filter(
      (p) =>
        p.categoria === Categoria.ADULTO || p.categoria === Categoria.PERSONAL,
    ).length;
    const nna = enRiesgo.filter(
      (p) =>
        p.categoria === Categoria.NINO || p.categoria === Categoria.ADOLESCENTE,
    ).length;

    return { adultos, nna };
  }

  private contarSemaforo(pacientes: PacienteStats[]) {
    const conteo: Record<ResultadoTriaje, number> = {
      VERDE: 0,
      AMARILLO: 0,
      ROJO: 0,
    };

    for (const p of pacientes) {
      const [ultimo] = p.triajes;
      if (ultimo) {
        conteo[ultimo.resultadoFinal] += 1;
      }
    }

    return conteo;
  }

  private async getAtencionesDiarias(
    pacienteWhere: Prisma.PacienteWhereInput,
  ) {
    const DIAS = 7;
    const hasta = this.finDeHoy();
    const desde = new Date(hasta);
    desde.setUTCDate(desde.getUTCDate() - (DIAS - 1));
    desde.setUTCHours(0, 0, 0, 0);

    const triajes = await this.prisma.triaje.findMany({
      where: {
        fecha: { gte: desde, lte: hasta },
        ...(Object.keys(pacienteWhere).length > 0
          ? { paciente: pacienteWhere }
          : {}),
      },
      select: {
        fecha: true,
        pacienteId: true,
        paciente: { select: { categoria: true } },
      },
      orderBy: { fecha: 'asc' },
    });

    const porDia = new Map<
      string,
      {
        ninos: number;
        adolescentes: number;
        adultos: number;
        personal: number;
        vistos: Set<string>;
      }
    >();

    for (let i = 0; i < DIAS; i += 1) {
      const fecha = new Date(desde);
      fecha.setUTCDate(fecha.getUTCDate() + i);
      const key = fecha.toISOString().slice(0, 10);
      porDia.set(key, {
        ninos: 0,
        adolescentes: 0,
        adultos: 0,
        personal: 0,
        vistos: new Set(),
      });
    }

    for (const triaje of triajes) {
      const key = triaje.fecha.toISOString().slice(0, 10);
      const bucket = porDia.get(key);
      if (!bucket || bucket.vistos.has(triaje.pacienteId)) continue;
      bucket.vistos.add(triaje.pacienteId);

      switch (triaje.paciente.categoria) {
        case Categoria.NINO:
          bucket.ninos += 1;
          break;
        case Categoria.ADOLESCENTE:
          bucket.adolescentes += 1;
          break;
        case Categoria.ADULTO:
          bucket.adultos += 1;
          break;
        case Categoria.PERSONAL:
          bucket.personal += 1;
          break;
      }
    }

    return [...porDia.entries()].map(
      ([fecha, { ninos, adolescentes, adultos, personal }]) => ({
        fecha,
        ninos,
        adolescentes,
        adultos,
        personal,
      }),
    );
  }

  private async getAlertas(pacienteWhere: Prisma.PacienteWhereInput) {
    const ALERTAS_LIMITE = 20;

    const alertas = await this.prisma.alerta.findMany({
      where: {
        atendida: false,
        triaje: {
          resultadoFinal: ResultadoTriaje.ROJO,
          ...(Object.keys(pacienteWhere).length > 0
            ? { paciente: pacienteWhere }
            : {}),
        },
      },
      orderBy: { createdAt: 'desc' },
      take: ALERTAS_LIMITE,
      select: {
        id: true,
        mensaje: true,
        createdAt: true,
        triaje: {
          select: {
            paciente: { select: { nombre: true, edad: true, categoria: true } },
            psicologo: { select: { nombre: true } },
          },
        },
      },
    });

    return alertas.map((alerta) => ({
      id: alerta.id,
      paciente: alerta.triaje.paciente.nombre,
      edad: alerta.triaje.paciente.edad,
      categoria: alerta.triaje.paciente.categoria,
      riesgo: alerta.mensaje,
      psicologo: alerta.triaje.psicologo.nombre,
      fecha: alerta.createdAt.toISOString(),
    }));
  }
}
