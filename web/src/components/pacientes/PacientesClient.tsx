"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { mockPacientes } from "@/lib/mockData";
import { PacientesFilters } from "./PacientesFilters";
import type { PacientesFiltersState } from "./PacientesFilters";
import { PacientesTable } from "./PacientesTable";
import { getPacientes, type PacienteApi } from "@/services/pacientes";

const initialFilters: PacientesFiltersState = {
  search: "",
  categoria: "",
  status: "",
  semaforo: "",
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

function normalizePaciente(raw: PacienteApi, index: number): PacienteView {
  const fallback =
    mockPacientes[index % mockPacientes.length] ?? mockPacientes[0];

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
  };
}

export function PacientesClient() {
  const [filters, setFilters] = useState<PacientesFiltersState>(initialFilters);
  const [pacientes, setPacientes] = useState<PacienteView[]>(mockPacientes);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPacientes() {
      try {
        const pacientesApi = await getPacientes();

        if (!isMounted) return;

        const pacientesNormalizados = pacientesApi.map((paciente, index) =>
          normalizePaciente(paciente, index)
        );

        setPacientes(
          pacientesNormalizados.length > 0
            ? pacientesNormalizados
            : mockPacientes
        );
        setUsingFallback(pacientesNormalizados.length === 0);
      } catch {
        if (!isMounted) return;

        setPacientes(mockPacientes);
        setUsingFallback(true);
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

        <Link
          href="/pacientes/nuevo"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Nuevo paciente
        </Link>
      </header>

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
              {usingFallback ? (
                <span className="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-800">
                  Modo respaldo mock
                </span>
              ) : null}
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

      <PacientesTable pacientes={pacientesFiltrados} />
    </div>
  );
}