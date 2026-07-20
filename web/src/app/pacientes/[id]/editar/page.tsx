"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PacienteForm } from "@/components/pacientes/PacienteForm";
import { getPacienteById, type PacienteApi } from "@/services/pacientes";
import type { PacienteFormValues } from "@/lib/validations/paciente";

function asNumber(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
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

function normalizeToFormValues(raw: PacienteApi): PacienteFormValues {
  return {
    nombre: raw.nombre ?? raw.name ?? "",
    edad: asNumber(raw.edad, 0),
    sexo: asTypedString(raw.sexo ?? raw.genero, undefined as unknown as PacienteFormValues["sexo"]),
    sectorVivienda: raw.sectorVivienda ?? raw.ubicacion ?? raw.campamento ?? "",
    categoria: asTypedString(raw.categoria, "ADULTO" as PacienteFormValues["categoria"]),
    motivoConsulta: raw.motivoConsulta ?? raw.motivo ?? "",
    status: asTypedString(raw.status ?? raw.estado, "PAP" as PacienteFormValues["status"]),
    necesidades: "",
    sintomas: asStringArray(raw.sintomas ?? raw.sintomasDetectados ?? raw.symptoms, []),
    riesgoSuicida: Boolean(raw.riesgoSuicida),
  };
}

export default function EditarPacientePage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [initialValues, setInitialValues] = useState<PacienteFormValues | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadPaciente() {
      if (!id) {
        setIsLoading(false);
        return;
      }

      try {
        const pacienteApi = await getPacienteById(id);
        if (!isMounted) return;

        setInitialValues(normalizeToFormValues(pacienteApi));
      } catch (error) {
        console.error("Error cargando paciente:", error);
        if (!isMounted) return;

        const message =
          error instanceof Error ? error.message : "No se pudo cargar el paciente.";
        setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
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
          <p className="text-sm text-gray-500">Cargando datos del paciente...</p>
        </div>
      </AppShell>
    );
  }

  if (error || !initialValues) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-lg font-bold text-red-800">No se pudo cargar el paciente</h1>
          <p className="mt-2 text-sm text-red-700">{error || "Intenta nuevamente."}</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold text-gray-900">Editar paciente</h1>
          <p className="mt-1 text-sm text-gray-500">
            Actualiza los datos del paciente.
          </p>
        </header>

        <PacienteForm mode="edit" pacienteId={id} initialValues={initialValues} />
      </div>
    </AppShell>
  );
}