"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { mockPacientes } from "@/lib/mockData";
import { PacientesFilters } from "./PacientesFilters";
import type { PacientesFiltersState } from "./PacientesFilters";
import { PacientesTable } from "./PacientesTable";

const initialFilters: PacientesFiltersState = {
  search: "",
  categoria: "",
  status: "",
  semaforo: "",
};

export function PacientesClient() {
  const [filters, setFilters] = useState<PacientesFiltersState>(initialFilters);

  const pacientesFiltrados = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return mockPacientes.filter((paciente) => {
      const matchesSearch =
        search.length === 0 ||
        paciente.nombre.toLowerCase().includes(search) ||
        paciente.motivoConsulta.toLowerCase().includes(search) ||
        paciente.sectorVivienda.toLowerCase().includes(search);

      const matchesCategoria =
        !filters.categoria || paciente.categoria === filters.categoria;

      const matchesStatus = !filters.status || paciente.status === filters.status;

      const matchesSemaforo =
        !filters.semaforo || paciente.semaforo === filters.semaforo;

      return (
        matchesSearch &&
        matchesCategoria &&
        matchesStatus &&
        matchesSemaforo
      );
    });
  }, [filters]);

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

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Mostrando{" "}
          <span className="font-semibold text-gray-900">
            {pacientesFiltrados.length}
          </span>{" "}
          de{" "}
          <span className="font-semibold text-gray-900">
            {mockPacientes.length}
          </span>{" "}
          pacientes
        </p>

        <button
          type="button"
          onClick={() => setFilters(initialFilters)}
          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          Limpiar filtros
        </button>
      </div>

      <PacientesTable pacientes={pacientesFiltrados} />
    </div>
  );
}