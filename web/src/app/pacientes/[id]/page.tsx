"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PacienteDetail } from "@/components/pacientes/PacienteDetail";
import type { Paciente, Semaforo } from "@/types/pacientes";
import { getPacienteById, type PacienteApi } from "@/services/pacientes";
import {
  getTriajesByPacienteId,
  type TriajeApi,
} from "@/services/triajes";

type TriajeView = {
  id: string;
  pacienteId: string;
  fecha: string;
  tipo: "ADULTOS" | "NNA";
  resultadoCalculado: Semaforo;
  resultadoFinal: Semaforo;
  evaluador: string;
  derivadoA?: string;
};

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

function asOptionalTypedString<T>(value: unknown) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value as T;
  }

  return undefined;
}

function asStringArray(value: unknown, fallback: string[]) {
  if (Array.isArray(value)) {
    return value
      .filter((item) => typeof item === "string" && item.trim().length > 0)
      .map((item) => item.trim());
  }

  return fallback;
}

function asSemaforo(value: unknown, fallback: Semaforo): Semaforo {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.toUpperCase();

  if (
    normalized === "VERDE" ||
    normalized === "AMARILLO" ||
    normalized === "ROJO"
  ) {
    return normalized as Semaforo;
  }

  return fallback;
}

function asTipoTriaje(value: unknown): "ADULTOS" | "NNA" {
  if (typeof value !== "string") {
    return "ADULTOS";
  }

  const normalized = value.toUpperCase();

  if (normalized === "NNA") {
    return "NNA";
  }

  return "ADULTOS";
}

function getEvaluadorName(value: unknown) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  if (value && typeof value === "object") {
    const maybeUser = value as {
      nombre?: string;
      name?: string;
      email?: string;
    };

    return maybeUser.nombre ?? maybeUser.name ?? maybeUser.email ?? "No registrado";
  }

  return "No registrado";
}

function normalizePaciente(raw: PacienteApi): Paciente {
  return {
    id: String(raw.id ?? ""),
    nombre: raw.nombre ?? raw.name ?? "Paciente sin nombre",
    edad: asNumber(raw.edad, 0),
    sexo: asTypedString<Paciente["sexo"]>(
      raw.sexo ?? raw.genero,
      "NO_ESPECIFICA" as Paciente["sexo"]
    ),
    categoria: asTypedString<Paciente["categoria"]>(
      raw.categoria,
      "ADULTO" as Paciente["categoria"]
    ),
    status: asTypedString<Paciente["status"]>(
      raw.status ?? raw.estado,
      "PAP" as Paciente["status"]
    ),
    semaforo: asOptionalTypedString<Paciente["semaforo"]>(
      raw.semaforo ?? raw.prioridad
    ),
    sintomas: asStringArray(
      raw.sintomas ?? raw.sintomasDetectados ?? raw.symptoms,
      []
    ),
    motivoConsulta:
      raw.motivoConsulta ?? raw.motivo ?? "No registrado",
    sectorVivienda:
      raw.sectorVivienda ??
      raw.ubicacion ??
      raw.campamento ??
      "No registrado",
    riesgoSuicida: Boolean(raw.riesgoSuicida),
  };
}

function normalizeTriaje(
  raw: TriajeApi,
  pacienteId: string
): TriajeView | null {
  if (!raw.id) {
    return null;
  }

  const resultadoCalculado = asSemaforo(
    raw.resultadoCalculado ?? raw.semaforo ?? raw.resultado,
    "AMARILLO"
  );

  return {
    id: String(raw.id),
    pacienteId: String(raw.pacienteId ?? raw.paciente?.id ?? pacienteId),
    fecha:
      raw.fecha ??
      raw.fechaAplicacion ??
      raw.createdAt ??
      new Date().toISOString(),
    tipo: asTipoTriaje(raw.tipo ?? raw.tipoTriaje),
    resultadoCalculado,
    resultadoFinal: asSemaforo(
      raw.resultadoFinal ?? raw.semaforo ?? raw.resultado,
      resultadoCalculado
    ),
    evaluador: getEvaluadorName(
      raw.evaluador ??
        raw.evaluadorNombre ??
        raw.psicologo ??
        raw.psicologoAsignado
    ),
    derivadoA: raw.derivadoA ?? raw.derivacion ?? undefined,
  };
}

export default function PacienteDetallePage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [triajes, setTriajes] = useState<TriajeView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadPaciente() {
      if (!id) {
        setIsLoading(false);
        return;
      }

      setError("");

      try {
        const [pacienteApi, triajesApi] = await Promise.all([
          getPacienteById(id),
          getTriajesByPacienteId(id),
        ]);

        if (!isMounted) return;

        const triajesNormalizados = triajesApi
          .map((triaje) => normalizeTriaje(triaje, id))
          .filter((triaje): triaje is TriajeView => Boolean(triaje))
          .sort(
            (a, b) =>
              new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
          );

        setPaciente(normalizePaciente(pacienteApi));
        setTriajes(triajesNormalizados);
      } catch (error) {
        console.error("Error cargando ficha del paciente:", error);

        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "No se pudo cargar la ficha del paciente.";

        setError(message);
        setPaciente(null);
        setTriajes([]);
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

  if (error || !paciente) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-lg font-bold text-red-800">
            No se pudo cargar el paciente
          </h1>
          <p className="mt-2 text-sm text-red-700">
            {error || "No se encontró la ficha del paciente seleccionado."}
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PacienteDetail paciente={paciente} triajes={triajes} />
    </AppShell>
  );
}