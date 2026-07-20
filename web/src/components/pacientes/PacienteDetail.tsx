import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardList,
  FileText,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import type { Paciente } from "@/types/pacientes";
import type { TriajeResumen } from "@/types/triajes";
import { SemaforoBadge } from "./SemaforoBadge";

type PacienteDetailProps = {
  paciente: Paciente;
  triajes: TriajeResumen[];
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getRutaTriaje(paciente: Paciente) {
  if (paciente.categoria === "NINO" || paciente.categoria === "ADOLESCENTE") {
    return `/pacientes/${paciente.id}/triaje/nna`;
  }

  return `/pacientes/${paciente.id}/triaje/adultos`;
}

function getTextoTriaje(paciente: Paciente) {
  if (paciente.categoria === "NINO" || paciente.categoria === "ADOLESCENTE") {
    return "Aplicar triaje NNA";
  }

  return "Aplicar triaje adultos";
}

export function PacienteDetail({ paciente, triajes }: PacienteDetailProps) {
  const ultimoTriaje = triajes[0];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/pacientes"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a pacientes
        </Link>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Ficha del paciente
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Datos generales, estado actual e historial de triajes.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href={`/pacientes/${paciente.id}/editar`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              <UserRound className="h-4 w-4" />
              Editar
            </Link>

            <Link
              href={getRutaTriaje(paciente)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <ClipboardList className="h-4 w-4" />
              {getTextoTriaje(paciente)}
            </Link>

            <Link
              href={`/pacientes/${paciente.id}/pruebas`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              <FileText className="h-4 w-4" />
              Pruebas
            </Link>
          </div>
        </div>
      </div>

      {paciente.riesgoSuicida && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
              <ShieldAlert className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-bold text-red-800">
                Riesgo suicida observado o referido
              </h2>
              <p className="mt-1 text-sm leading-6 text-red-700">
                Este caso requiere atención prioritaria y aplicación cuidadosa
                del cuestionario correspondiente. No sustituye la evaluación
                clínica profesional.
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div className="flex gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <UserRound className="h-7 w-7" />
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {paciente.nombre}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {paciente.sectorVivienda}
                </p>
              </div>
            </div>

            <SemaforoBadge semaforo={paciente.semaforo} />
          </div>

          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Edad
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-900">
                {paciente.edad} años
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Sexo
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-900">
                {paciente.sexo}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Categoría
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-900">
                {paciente.categoria}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Status
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-900">
                {paciente.status}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Motivo de consulta
              </dt>
              <dd className="mt-1 text-sm leading-6 text-gray-700">
                {paciente.motivoConsulta}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Necesidades observadas
              </dt>
              <dd className="mt-1 text-sm leading-6 text-gray-700">
                {paciente.necesidades || "Sin necesidades registradas."}
              </dd>
            </div>
          </dl>
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Estado actual
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Último semáforo
                </p>
                <div className="mt-2">
                  <SemaforoBadge semaforo={paciente.semaforo} />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Último triaje
                </p>
                <p className="mt-2 text-sm text-gray-700">
                  {ultimoTriaje
                    ? `${ultimoTriaje.tipo} · ${formatDate(ultimoTriaje.fecha)}`
                    : "Sin triajes aplicados."}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Síntomas
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {paciente.sintomas.map((sintoma) => (
                    <span
                      key={sintoma}
                      className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"
                    >
                      {sintoma}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
            <div className="flex gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-700" />
              <div>
                <h2 className="font-bold text-yellow-900">
                  Recordatorio clínico
                </h2>
                <p className="mt-1 text-sm leading-6 text-yellow-800">
                  El semáforo orienta la prioridad de atención. La decisión
                  clínica final corresponde al profesional responsable.
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-6 py-5">
          <h2 className="text-lg font-bold text-gray-900">
            Historial de triajes
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Cuestionarios aplicados a este paciente.
          </p>
        </div>

        {triajes.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-gray-500">
              Este paciente todavía no tiene triajes registrados.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Fecha</th>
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
                {triajes.map((triaje) => (
                  <tr key={triaje.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-700">
                      {formatDate(triaje.fecha)}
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
                        Ver resultado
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
  );
}