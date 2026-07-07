import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, UserRound } from "lucide-react";
import { mockPacientes, mockTriajes } from "@/lib/mockData";
import { SemaforoBadge } from "@/components/pacientes/SemaforoBadge";

type TriajeDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TriajeDetailPage({
  params,
}: TriajeDetailPageProps) {
  const { id } = await params;

  const triaje = mockTriajes.find((item) => item.id === id);

  if (!triaje) {
    notFound();
  }

  const paciente = mockPacientes.find((item) => item.id === triaje.pacienteId);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <Link
            href={paciente ? `/pacientes/${paciente.id}` : "/pacientes"}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a ficha del paciente
          </Link>

          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Detalle de triaje
              </p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                Triaje {triaje.tipo}
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                ID: <span className="font-mono">{triaje.id}</span>
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Resultado final
              </p>

              <div className="mt-3">
                <SemaforoBadge semaforo={triaje.resultadoFinal} />
              </div>
            </div>
          </div>
        </div>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <UserRound className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Paciente
                </h2>

                <p className="text-sm text-gray-500">
                  Información asociada al triaje
                </p>
              </div>
            </div>

            {paciente ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <InfoItem label="Nombre" value={paciente.nombre} />
                <InfoItem label="Edad" value={`${paciente.edad} años`} />
                <InfoItem label="Categoría" value={paciente.categoria} />
                <InfoItem label="Sector vivienda" value={paciente.sectorVivienda} />
                <InfoItem label="Motivo de consulta" value={paciente.motivoConsulta} />
                <InfoItem label="Status" value={paciente.status} />
              </div>
            ) : (
              <p className="mt-6 text-sm text-red-600">
                No se encontró el paciente asociado a este triaje.
              </p>
            )}
          </div>

          <aside className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50 text-gray-600">
                <CalendarDays className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Resumen
                </h2>

                <p className="text-sm text-gray-500">
                  Datos del registro
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <InfoItem
                label="Fecha"
                value={new Date(triaje.fecha).toLocaleString("es-VE")}
              />

              <InfoItem label="Evaluador" value={triaje.evaluador} />

              <InfoItem
                label="Resultado calculado"
                value={triaje.resultadoCalculado}
              />

              <InfoItem
                label="Resultado final"
                value={triaje.resultadoFinal}
              />

              <InfoItem
                label="Derivado a"
                value={triaje.derivadoA || "No especificado"}
              />
            </div>
          </aside>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Respuestas del triaje
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Esta sección queda preparada para mostrar las respuestas completas
            cuando el backend devuelva el detalle del triaje. Por ahora el mock
            solo contiene el resumen.
          </p>
        </section>
      </div>
    </main>
  );
}

type InfoItemProps = {
  label: string;
  value: string;
};

function InfoItem({ label, value }: InfoItemProps) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium text-gray-800">
        {value}
      </p>
    </div>
  );
}