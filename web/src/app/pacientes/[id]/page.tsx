"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PacienteDetail } from "@/components/pacientes/PacienteDetail";
import { mockPacientes, mockTriajes } from "@/lib/mockData";
import { getPacienteById, type PacienteApi } from "@/services/pacientes";
import {
  getTriajesByPacienteId,
  type TriajeApi,
} from "@/services/triajes";

type PacienteView = (typeof mockPacientes)[number];
type TriajeView = (typeof mockTriajes)[number];

function asNumber(value: unknown, fallback: number) {
  const parsed = Number(value);

  if (Number.isFinite(parsed)) {
    return parsed;
  }

  return fallback;
}

function asTypedString<T>(value: unknown, fallback: T) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value as T;
  }

  return fallback;
}

function asStringArray(value: unknown, fallback: string[]) {
  if (Array.isArray(value)) {
    return value
      .filter((item) => typeof item === "string" && item.trim().length > 0)
      .map((item) => item.trim());
  }

  return fallback;
}

function normalizePaciente(
  raw: PacienteApi,
  fallback: PacienteView
): PacienteView {
  return {
    ...fallback,
    id: String(raw.id ?? fallback.id),
    nombre: raw.nombre ?? raw.name ?? fallback.nombre,
    edad: asNumber(raw.edad, fallback.edad),
    sexo: asTypedString<PacienteView["sexo"]>(
      raw.sexo ?? raw.genero,
      fallback.sexo
    ),
    categoria: asTypedString<PacienteView["categoria"]>(
      raw.categoria,
      fallback.categoria
    ),
    status: asTypedString<PacienteView["status"]>(
      raw.status ?? raw.estado,
      fallback.status
    ),
    semaforo: asTypedString<PacienteView["semaforo"]>(
      raw.semaforo ?? raw.prioridad,
      fallback.semaforo
    ),
    sintomas: asStringArray(
      raw.sintomas ?? raw.sintomasDetectados ?? raw.symptoms,
      fallback.sintomas
    ),
    motivoConsulta:
      raw.motivoConsulta ?? raw.motivo ?? fallback.motivoConsulta,
    sectorVivienda:
      raw.sectorVivienda ??
      raw.ubicacion ??
      raw.campamento ??
      fallback.sectorVivienda,
  };
}

function getMockTriajesByPacienteId(id: string) {
  return mockTriajes
    .filter((triaje) => String(triaje.pacienteId) === String(id))
    .sort(
      (a, b) =>
        new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    );
}

function getEvaluadorName(value: unknown, fallback: string) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  if (value && typeof value === "object") {
    const maybeUser = value as {
      nombre?: string;
      name?: string;
      email?: string;
    };

    return maybeUser.nombre ?? maybeUser.name ?? maybeUser.email ?? fallback;
  }

  return fallback;
}

function normalizeTriaje(
  raw: TriajeApi,
  index: number,
  pacienteId: string
): TriajeView {
  const fallback =
    mockTriajes[index % mockTriajes.length] ?? mockTriajes[0];

  return {
    ...fallback,
    id: String(raw.id ?? fallback.id),
    pacienteId: String(raw.pacienteId ?? pacienteId),
    fecha:
      raw.fecha ??
      raw.fechaAplicacion ??
      raw.createdAt ??
      fallback.fecha,
    tipo: asTypedString<TriajeView["tipo"]>(
      raw.tipo ?? raw.tipoTriaje,
      fallback.tipo
    ),
    resultadoFinal: asTypedString<TriajeView["resultadoFinal"]>(
      raw.resultadoFinal ?? raw.semaforo ?? raw.resultado,
      fallback.resultadoFinal
    ),
    evaluador: getEvaluadorName(
      raw.evaluador ??
        raw.evaluadorNombre ??
        raw.psicologo ??
        raw.psicologoAsignado,
      fallback.evaluador
    ),
    derivadoA: raw.derivadoA ?? raw.derivacion ?? fallback.derivadoA,
  };
}


export default function PacienteDetallePage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [paciente, setPaciente] = useState<PacienteView | null>(null);
  const [triajes, setTriajes] = useState<TriajeView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPaciente() {
      if (!id) {
        setIsLoading(false);
        return;
      }

      try {
        const [pacienteApi, triajesApi] = await Promise.all([
          getPacienteById(id),
          getTriajesByPacienteId(id),
        ]);

        if (!isMounted) return;

        const fallback =
          mockPacientes.find((item) => String(item.id) === String(id)) ??
          mockPacientes[0];

        const triajesNormalizados = triajesApi
          .map((triaje, index) => normalizeTriaje(triaje, index, id))
          .sort(
            (a, b) =>
              new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
          );

        setPaciente(normalizePaciente(pacienteApi, fallback));
        setTriajes(triajesNormalizados);
        setUsingFallback(false);
      } catch {
        if (!isMounted) return;

        const fallback = mockPacientes.find(
          (item) => String(item.id) === String(id)
        );

        if (fallback) {
          setPaciente(fallback);
          setTriajes(getMockTriajesByPacienteId(id));
          setUsingFallback(true);
        } else {
          setPaciente(null);
          setTriajes([]);
          setUsingFallback(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPaciente();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando ficha del paciente...
          </p>
        </div>
      </AppShell>
    );
  }

  if (!paciente) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-bold text-gray-900">
            Paciente no encontrado
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            No se pudo cargar la ficha del paciente seleccionado.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-4">
        {usingFallback ? (
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800">
            Mostrando información de respaldo mock.
          </div>
        ) : null}

        <PacienteDetail paciente={paciente} triajes={triajes} />
      </div>
    </AppShell>
  );
}