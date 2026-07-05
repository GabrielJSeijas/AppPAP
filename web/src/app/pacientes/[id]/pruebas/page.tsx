import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  ImagePlus,
  Upload,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { mockPacientes, mockPruebas } from "@/lib/mockData";

type PruebasPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getEstadoClass(estado: string) {
  if (estado === "REVISADA") {
    return "bg-green-100 text-green-700";
  }

  if (estado === "EN_REVISION") {
    return "bg-yellow-100 text-yellow-700";
  }

  return "bg-gray-100 text-gray-600";
}

export default async function PruebasPacientePage({ params }: PruebasPageProps) {
  const { id } = await params;

  const paciente = mockPacientes.find((item) => item.id === id);

  if (!paciente) {
    notFound();
  }

  const pruebas = mockPruebas
    .filter((item) => item.pacienteId === paciente.id)
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Link
            href={`/pacientes/${paciente.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a ficha del paciente
          </Link>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Pruebas del paciente
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Paciente:{" "}
                <span className="font-semibold text-gray-700">
                  {paciente.nombre}
                </span>{" "}
                · {paciente.edad} años · {paciente.categoria}
              </p>
            </div>

            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Upload className="h-4 w-4" />
              Registrar prueba
            </button>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Total de pruebas
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {pruebas.length}
            </p>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-5">
            <p className="text-sm font-semibold text-yellow-700">
              En revisión
            </p>
            <p className="mt-2 text-3xl font-bold text-yellow-900">
              {pruebas.filter((item) => item.estado === "EN_REVISION").length}
            </p>
          </div>

          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
            <p className="text-sm font-semibold text-green-700">
              Revisadas
            </p>
            <p className="mt-2 text-3xl font-bold text-green-900">
              {pruebas.filter((item) => item.estado === "REVISADA").length}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Historial de pruebas
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Pruebas proyectivas, relatos o archivos asociados al paciente.
            </p>
          </div>

          {pruebas.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-gray-500">
                <ImagePlus className="h-7 w-7" />
              </div>

              <p className="mt-4 text-sm font-semibold text-gray-700">
                Este paciente todavía no tiene pruebas registradas.
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Más adelante aquí se podrán subir imágenes, documentos o notas
                clínicas asociadas.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {pruebas.map((prueba) => (
                <article
                  key={prueba.id}
                  className="flex flex-col gap-4 px-6 py-5 transition hover:bg-gray-50 lg:flex-row lg:items-start lg:justify-between"
                >
                  <div className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <FileText className="h-5 w-5" />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-gray-900">
                          {prueba.titulo}
                        </h3>

                        <span
                          className={[
                            "rounded-full px-2.5 py-1 text-xs font-bold",
                            getEstadoClass(prueba.estado),
                          ].join(" ")}
                        >
                          {prueba.estado}
                        </span>

                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          {prueba.tipo}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-gray-500">
                        {formatDate(prueba.fecha)} · {prueba.evaluador}
                      </p>

                      {prueba.descripcion && (
                        <p className="mt-2 text-sm leading-6 text-gray-700">
                          {prueba.descripcion}
                        </p>
                      )}

                      {prueba.archivoNombre && (
                        <p className="mt-2 text-sm font-medium text-gray-600">
                          Archivo: {prueba.archivoNombre}
                        </p>
                      )}

                      {prueba.observaciones && (
                        <p className="mt-3 rounded-xl bg-gray-50 px-4 py-3 text-sm leading-6 text-gray-700">
                          {prueba.observaciones}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 lg:justify-end">
                    <button
                      type="button"
                      className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
                    >
                      Ver archivo
                    </button>

                    <button
                      type="button"
                      className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                      Revisar
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}