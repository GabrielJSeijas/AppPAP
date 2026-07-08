"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SemaforoBadge } from "@/components/pacientes/SemaforoBadge";
import { getPacientes, type PacienteApi } from "@/services/pacientes";
import { getTriajesByPacienteId, type TriajeApi } from "@/services/triajes";

type TipoFiltro = "TODOS" | "ADULTOS" | "NNA";
type SemaforoFiltro = "TODOS" | "VERDE" | "AMARILLO" | "ROJO";

type SemaforoView = "VERDE" | "AMARILLO" | "ROJO";

type TriajeRow = {
  id: string;
  pacienteId: string;
  pacienteNombre: string;
  fecha: string;
  tipo: string;
  resultadoFinal: SemaforoView;
  evaluador: string;
  derivadoA: string | null;
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getPacienteNombre(paciente: PacienteApi) {
  return paciente.nombre ?? paciente.name ?? "Paciente no disponible";
}

function getPacienteId(paciente: PacienteApi) {
  return String(paciente.id ?? "");
}

function asSemaforo(value: unknown, fallback: SemaforoView): SemaforoView {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.toUpperCase();

  if (
    normalized === "VERDE" ||
    normalized === "AMARILLO" ||
    normalized === "ROJO"
  ) {
    return normalized;
  }

  return fallback;
}

function getEvaluadorName(value: unknown) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  if (value && typeof value === "object") {
    const item = value as {
      nombre?: string;
      name?: string;
      email?: string;
    };

    return item.nombre ?? item.name ?? item.email ?? "No registrado";
  }

  return "No registrado";
}

function normalizeTriaje(
  raw: TriajeApi,
  paciente: PacienteApi
): TriajeRow | null {
  const id = raw.id;

  if (!id) {
    return null;
  }

  const pacienteId =
    raw.pacienteId ??
    raw.paciente?.id ??
    paciente.id;

  if (!pacienteId) {
    return null;
  }

  return {
    id: String(id),
    pacienteId: String(pacienteId),
    pacienteNombre:
      raw.paciente?.nombre ??
      raw.paciente?.name ??
      getPacienteNombre(paciente),
    fecha:
      raw.fecha ??
      raw.fechaAplicacion ??
      raw.createdAt ??
      new Date().toISOString(),
    tipo: raw.tipo ?? raw.tipoTriaje ?? "No especificado",
    resultadoFinal: asSemaforo(
      raw.resultadoFinal ?? raw.semaforo ?? raw.resultado,
      "AMARILLO"
    ),
    evaluador: getEvaluadorName(
      raw.evaluador ??
        raw.evaluadorNombre ??
        raw.psicologo ??
        raw.psicologoAsignado
    ),
    derivadoA: raw.derivadoA ?? raw.derivacion ?? null,
  };
}

export default function TriajesPage() {
  const [triajes, setTriajes] = useState<TriajeRow[]>([]);
  const [tipoFiltro, setTipoFiltro] = useState<TipoFiltro>("TODOS");
  const [semaforoFiltro, setSemaforoFiltro] =
    useState<SemaforoFiltro>("TODOS");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadTriajes() {
      setError("");

      try {
        const pacientes = await getPacientes();

        const resultados = await Promise.allSettled(
          pacientes.map(async (paciente) => {
            const pacienteId = getPacienteId(paciente);

            if (!pacienteId) {
              return [];
            }

            const triajesPaciente = await getTriajesByPacienteId(pacienteId);

            return triajesPaciente
              .map((triaje) => normalizeTriaje(triaje, paciente))
              .filter((triaje): triaje is TriajeRow => Boolean(triaje));
          })
        );

        if (!isMounted) return;

        const triajesNormalizados = resultados
          .flatMap((resultado) =>
            resultado.status === "fulfilled" ? resultado.value : []
          )
          .sort(
            (a, b) =>
              new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
          );

        setTriajes(triajesNormalizados);
      } catch (error) {
        console.error("Error cargando triajes:", error);

        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "No se pudieron cargar los triajes.";

        setError(message);
        setTriajes([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadTriajes();

    return () => {
      isMounted = false;
    };
  }, []);

  const triajesFiltrados = useMemo(() => {
    return triajes
      .filter((triaje) => {
        if (tipoFiltro === "TODOS") {
          return true;
        }

        return triaje.tipo === tipoFiltro;
      })
      .filter((triaje) => {
        if (semaforoFiltro === "TODOS") {
          return true;
        }

        return triaje.resultadoFinal === semaforoFiltro;
      });
  }, [triajes, tipoFiltro, semaforoFiltro]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileText className="h-6 w-6" />
              </div>

              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Triajes
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Historial general de cuestionarios aplicados.
                </p>
              </div>
            </div>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        ) : null}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Triajes registrados
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {isLoading ? "..." : triajes.length}
            </p>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-semibold text-red-700">
              Casos en rojo
            </p>
            <p className="mt-2 text-3xl font-bold text-red-900">
              {isLoading
                ? "..."
                : triajes.filter((triaje) => triaje.resultadoFinal === "ROJO")
                    .length}
            </p>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-5">
            <p className="text-sm font-semibold text-yellow-700">
              Casos amarillos
            </p>
            <p className="mt-2 text-3xl font-bold text-yellow-900">
              {isLoading
                ? "..."
                : triajes.filter(
                    (triaje) => triaje.resultadoFinal === "AMARILLO"
                  ).length}
            </p>
          </div>
        </section>

        <form
          onSubmit={(event) => event.preventDefault()}
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Tipo de triaje
              </label>

              <select
                value={tipoFiltro}
                onChange={(event) =>
                  setTipoFiltro(event.target.value as TipoFiltro)
                }
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              >
                <option value="TODOS">Todos</option>
                <option value="ADULTOS">Adultos</option>
                <option value="NNA">NNA</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Semáforo
              </label>

              <select
                value={semaforoFiltro}
                onChange={(event) =>
                  setSemaforoFiltro(event.target.value as SemaforoFiltro)
                }
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              >
                <option value="TODOS">Todos</option>
                <option value="VERDE">Verde</option>
                <option value="AMARILLO">Amarillo</option>
                <option value="ROJO">Rojo</option>
              </select>
            </div>

            <div className="flex items-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setTipoFiltro("TODOS");
                  setSemaforoFiltro("TODOS");
                }}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
              >
                Limpiar
              </button>
            </div>
          </div>
        </form>

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Triajes registrados
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Consulta el resultado de cada triaje y accede a su detalle.
            </p>
          </div>

          {isLoading ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">
                Cargando triajes...
              </p>
            </div>
          ) : triajesFiltrados.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">
                Todavía no hay triajes registrados.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Fecha</th>
                    <th className="px-6 py-4 font-semibold">Paciente</th>
                    <th className="px-6 py-4 font-semibold">Tipo</th>
                    <th className="px-6 py-4 font-semibold">Resultado</th>
                    <th className="px-6 py-4 font-semibold">Evaluador</th>
                    <th className="px-6 py-4 font-semibold">Derivado a</th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Acción
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {triajesFiltrados.map((triaje) => (
                    <tr key={triaje.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-gray-700">
                        {formatDate(triaje.fecha)}
                      </td>

                      <td className="px-6 py-4">
                        <Link
                          href={`/pacientes/${triaje.pacienteId}`}
                          className="font-semibold text-gray-900 hover:text-blue-600"
                        >
                          {triaje.pacienteNombre}
                        </Link>
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {triaje.tipo}
                      </td>

                      <td className="px-6 py-4">
                        <SemaforoBadge semaforo={triaje.resultadoFinal} />
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {triaje.evaluador}
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {triaje.derivadoA || "No registrado"}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/triajes/${triaje.id}`}
                          className="font-semibold text-blue-600 hover:text-blue-700"
                        >
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}