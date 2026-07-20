"use client";

import { Search } from "lucide-react";
import { useCatalogos } from "@/hooks/useCatalogos";
import type {
  CategoriaPaciente,
  Semaforo,
  StatusPaciente,
} from "@/types/pacientes";

export type PacientesFiltersState = {
  search: string;
  categoria: CategoriaPaciente | "";
  status: StatusPaciente | "";
  semaforo: Semaforo | "";
};

type PacientesFiltersProps = {
  filters: PacientesFiltersState;
  onChange: (filters: PacientesFiltersState) => void;
};

export function PacientesFilters({
  filters,
  onChange,
}: PacientesFiltersProps) {
  const { categoria: CATEGORIA_OPTIONS, status: STATUS_OPTIONS, semaforo: SEMAFORO_OPTIONS } = useCatalogos();

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-4">
        <div className="relative md:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            value={filters.search}
            onChange={(event) =>
              onChange({
                ...filters,
                search: event.target.value,
              })
            }
            placeholder="Buscar paciente..."
            className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          />
        </div>

        <select
          value={filters.categoria}
          onChange={(event) =>
            onChange({
              ...filters,
              categoria: event.target.value as CategoriaPaciente | "",
            })
          }
          className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        >
          <option value="">Todas las categorías</option>
          {CATEGORIA_OPTIONS.map((categoria) => (
            <option key={categoria} value={categoria}>
              {categoria}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(event) =>
            onChange({
              ...filters,
              status: event.target.value as StatusPaciente | "",
            })
          }
          className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        >
          <option value="">Todos los status</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={filters.semaforo}
          onChange={(event) =>
            onChange({
              ...filters,
              semaforo: event.target.value as Semaforo | "",
            })
          }
          className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        >
          <option value="">Todos los semáforos</option>
          {SEMAFORO_OPTIONS.map((semaforo) => (
            <option key={semaforo} value={semaforo}>
              {semaforo}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}