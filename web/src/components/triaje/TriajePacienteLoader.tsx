"use client";

import { useEffect, useState } from "react";
import type { Paciente } from "@/types/pacientes";
import { getPacienteById, type PacienteApi } from "@/services/pacientes";
import { AdultosForm } from "@/components/triaje/AdultosForm";
import { NnaForm } from "@/components/triaje/NnaForm";

type TriajePacienteLoaderProps = {
  pacienteId: string;
  tipo: "ADULTOS" | "NNA";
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
    motivoConsulta:
      raw.motivoConsulta ?? raw.motivo ?? "No registrado",
    sectorVivienda:
      raw.sectorVivienda ??
      raw.ubicacion ??
      raw.campamento ??
      "No registrado",
    sintomas: asStringArray(
      raw.sintomas ?? raw.sintomasDetectados ?? raw.symptoms,
      []
    ),
    riesgoSuicida: Boolean(raw.riesgoSuicida),
  };
}

export function TriajePacienteLoader({
  pacienteId,
  tipo,
}: TriajePacienteLoaderProps) {
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadPaciente() {
      setError("");

      try {
        const pacienteApi = await getPacienteById(pacienteId);

        if (!isMounted) return;

        setPaciente(normalizePaciente(pacienteApi));
      } catch (error) {
        console.error("Error cargando paciente para triaje:", error);

        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "No se pudo cargar el paciente seleccionado.";

        setError(message);
        setPaciente(null);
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
  }, [pacienteId]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-gray-500">
          Cargando paciente...
        </p>
      </div>
    );
  }

  if (error || !paciente) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-lg font-bold text-red-800">
          No se pudo cargar el paciente
        </h1>
        <p className="mt-2 text-sm text-red-700">
          {error || "Intenta nuevamente."}
        </p>
      </div>
    );
  }

  if (tipo === "NNA") {
    return <NnaForm paciente={paciente} />;
  }

  return <AdultosForm paciente={paciente} />;
}
