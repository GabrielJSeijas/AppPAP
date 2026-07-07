"use client";

import { useEffect, useState } from "react";
import type { Paciente } from "@/types/pacientes";
import { mockPacientes } from "@/lib/mockData";
import { getPacienteById, type PacienteApi } from "@/services/pacientes";
import { AdultosForm } from "@/components/triaje/AdultosForm";
import { NnaForm } from "@/components/triaje/NnaForm";

type TriajePacienteLoaderProps = {
  pacienteId: string;
  tipo: "ADULTOS" | "NNA";
};

type PacienteView = (typeof mockPacientes)[number];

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

function normalizePaciente(raw: PacienteApi, fallback: PacienteView): Paciente {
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
    motivoConsulta:
      raw.motivoConsulta ?? raw.motivo ?? fallback.motivoConsulta,
    sectorVivienda:
      raw.sectorVivienda ??
      raw.ubicacion ??
      raw.campamento ??
      fallback.sectorVivienda,
    sintomas: asStringArray(raw.sintomas, fallback.sintomas),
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
      try {
        const pacienteApi = await getPacienteById(pacienteId);

        if (!isMounted) return;

        const fallback =
          mockPacientes.find((item) => String(item.id) === String(pacienteId)) ??
          mockPacientes[0];

        setPaciente(normalizePaciente(pacienteApi, fallback));
      } catch (error) {
        console.error("Error cargando paciente para triaje:", error);

        if (!isMounted) return;

        setError("No se pudo cargar el paciente seleccionado.");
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