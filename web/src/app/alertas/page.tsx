import Link from "next/link";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { mockAlertas, mockTriajes } from "@/lib/mockData";
import { SemaforoBadge } from "@/components/pacientes/SemaforoBadge";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default function AlertasPage() {
  const alertas = [...mockAlertas].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Bandeja de alertas
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Casos ROJOS o prioritarios pendientes de revisión.
              </p>
            </div>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-semibold text-red-700">
              Alertas activas
            </p>
            <p className="mt-2 text-3xl font-bold text-red-900">
              {alertas.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Pendientes
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {alertas.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Atendidas
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              0
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Casos prioritarios
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Alertas generadas por riesgo clínico, menor no acompañado o
              interferencia severa.
            </p>
          </div>

          {alertas.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">
                No hay alertas pendientes.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {alertas.map((alerta) => {
                const triaje = mockTriajes.find((item) => item.id === alerta.triajeId);
                return (
                  <article
                    key={alerta.id}
                    className="flex flex-col gap-4 px-6 py-5 transition hover:bg-gray-50 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                        <ShieldAlert className="h-5 w-5" />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-gray-900">
                            {alerta.paciente}
                          </h3>

                          {triaje ? (
                            <SemaforoBadge semaforo={triaje.resultadoFinal} />
                          ) : (
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                              Sin triaje
                            </span>
                          )}

                          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                            {alerta.categoria}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-gray-500">
                          {alerta.edad} años · {formatDate(alerta.fecha)} ·{" "}
                          {alerta.psicologo}
                        </p>

                        <p className="mt-2 text-sm font-medium text-red-700">
                          {alerta.riesgo}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 lg:justify-end">
                      <Link
                        href={`/pacientes/${alerta.pacienteId}`}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
                      >
                        Ver paciente
                      </Link>

                      <Link
                        href={`/triajes/${alerta.triajeId}`}
                        className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
                      >
                        Revisar triaje
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}