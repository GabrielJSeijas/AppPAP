"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PacientesFilters } from "./PacientesFilters";
import type { PacientesFiltersState } from "./PacientesFilters";
import { PacientesTable } from "./PacientesTable";
import type { Paciente } from "@/types/pacientes";
import { getPacientes, type PacienteApi } from "@/services/pacientes";
import { getCurrentUserRole, canCreatePaciente } from "@/services/permissions";

const initialFilters: PacientesFiltersState = {
  search: "",
  categoria: "",
  status: "",
  semaforo: "",
};

type PacienteView = Paciente;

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

function normalizePaciente(raw: PacienteApi, index: number): PacienteView {
  return {
    id: String(raw.id ?? `paciente-${index}`),
    nombre: raw.nombre ?? raw.name ?? "Paciente sin nombre",
    edad: asNumber(raw.edad, 0),
    sexo: asTypedString<PacienteView["sexo"]>(
      raw.sexo ?? raw.genero,
      "NO_ESPECIFICA" as PacienteView["sexo"]
    ),
    categoria: asTypedString<PacienteView["categoria"]>(
      raw.categoria,
      "ADULTO" as PacienteView["categoria"]
    ),
    status: asTypedString<PacienteView["status"]>(
      raw.status ?? raw.estado,
      "PAP" as PacienteView["status"]
    ),
    semaforo: asOptionalTypedString<PacienteView["semaforo"]>(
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
    riesgoSuicida: Boolean(raw.riesgoSuicida)
  };
}

export function PacientesClient() {
  const [filters, setFilters] = useState<PacientesFiltersState>(initialFilters);
  const [pacientes, setPacientes] = useState<PacienteView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const userRole = getCurrentUserRole();
  const canCreate = canCreatePaciente(userRole);

  useEffect(() => {
    let isMounted = true;

    async function loadPacientes() {
      setError("");

      try {
        const pacientesApi = await getPacientes();

        if (!isMounted) return;

        const pacientesNormalizados = pacientesApi.map((paciente, index) =>
          normalizePaciente(paciente, index)
        );

        setPacientes(pacientesNormalizados);
      } catch (error) {
        console.error("Error cargando pacientes:", error);

        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "No se pudieron cargar los pacientes.";

        setError(message);
        setPacientes([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPacientes();

    return () => {
      isMounted = false;
    };
  }, []);

  const pacientesFiltrados = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return pacientes.filter((paciente) => {
      const matchesSearch =
        search.length === 0 ||
        paciente.nombre.toLowerCase().includes(search) ||
        paciente.motivoConsulta.toLowerCase().includes(search) ||
        paciente.sectorVivienda.toLowerCase().includes(search);

      const matchesCategoria =
        !filters.categoria || paciente.categoria === filters.categoria;

      const matchesStatus =
        !filters.status || paciente.status === filters.status;

      const matchesSemaforo =
        !filters.semaforo || paciente.semaforo === filters.semaforo;

      return (
        matchesSearch &&
        matchesCategoria &&
        matchesStatus &&
        matchesSemaforo
      );
    });
  }, [filters, pacientes]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pacientes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Lista de pacientes registrados en el campamento.
          </p>
        </div>

        {canCreate && (
          <Link
            href="/pacientes/nuevo"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Nuevo paciente
          </Link>
        )}
      </header>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : null}

      <PacientesFilters filters={filters} onChange={setFilters} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-500">
          {isLoading ? (
            "Cargando pacientes..."
          ) : (
            <>
              Mostrando{" "}
              <span className="font-semibold text-gray-900">
                {pacientesFiltrados.length}
              </span>{" "}
              de{" "}
              <span className="font-semibold text-gray-900">
                {pacientes.length}
              </span>{" "}
              pacientes
            </>
          )}
        </p>

        <button
          type="button"
          onClick={() => setFilters(initialFilters)}
          className="text-left text-sm font-semibold text-blue-600 hover:text-blue-700 sm:text-right"
        >
          Limpiar filtros
        </button>
      </div>

      {!isLoading && pacientesFiltrados.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            {pacientes.length === 0
              ? "Todavía no hay pacientes registrados."
              : "No hay pacientes que coincidan con los filtros."}
          </p>
        </div>
      ) : (
        <PacientesTable pacientes={pacientesFiltrados} />
      )}
    </div>
  );
}