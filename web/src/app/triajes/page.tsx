import Link from "next/link";
import { FileText } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SemaforoBadge } from "@/components/pacientes/SemaforoBadge";
import { mockPacientes, mockTriajes } from "@/lib/mockData";

type TriajesPageProps = {
  searchParams: Promise<{
    tipo?: string;
    semaforo?: string;
  }>;
};

type TipoFiltro = "TODOS" | "ADULTOS" | "NNA";
type SemaforoFiltro = "TODOS" | "VERDE" | "AMARILLO" | "ROJO";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function normalizeTipo(value?: string): TipoFiltro {
  if (value === "ADULTOS" || value === "NNA") {
    return value;
  }

  return "TODOS";
}

function normalizeSemaforo(value?: string): SemaforoFiltro {
  if (value === "VERDE" || value === "AMARILLO" || value === "ROJO") {
    return value;
  }

  return "TODOS";
}

export default async function TriajesPage({ searchParams }: TriajesPageProps) {
  const params = await searchParams;

  const tipoFiltro = normalizeTipo(params.tipo);
  const semaforoFiltro = normalizeSemaforo(params.semaforo);

  const triajes = [...mockTriajes]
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
    })
    .sort(
      (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    );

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

        <form
          method="get"
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Tipo de triaje
              </label>

              <select
                name="tipo"
                defaultValue={tipoFiltro}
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
                name="semaforo"
                defaultValue={semaforoFiltro}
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
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Filtrar
              </button>

              <Link
                href="/triajes"
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
              >
                Limpiar
              </Link>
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

          {triajes.length === 0 ? (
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
                  {triajes.map((triaje) => {
                    const paciente = mockPacientes.find(
                      (item) => item.id === triaje.pacienteId
                    );

                    return (
                      <tr key={triaje.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-700">
                          {formatDate(triaje.fecha)}
                        </td>

                        <td className="px-6 py-4">
                          {paciente ? (
                            <Link
                              href={`/pacientes/${paciente.id}`}
                              className="font-semibold text-gray-900 hover:text-blue-600"
                            >
                              {paciente.nombre}
                            </Link>
                          ) : (
                            <span className="text-red-600">
                              Paciente no encontrado
                            </span>
                          )}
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
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}