"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, UserRound } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { mockPacientes, mockTriajes } from "@/lib/mockData";
import { SemaforoBadge } from "@/components/pacientes/SemaforoBadge";
import { getPacienteById, type PacienteApi } from "@/services/pacientes";
import { getTriajeById, type TriajeApi } from "@/services/triajes";

type SemaforoView = "VERDE" | "AMARILLO" | "ROJO";

type PacienteView = (typeof mockPacientes)[number];

type RespuestaView = {
  pregunta: string;
  respuesta: string;
};

type TriajeDetailView = {
  id: string;
  pacienteId: string | null;
  fecha: string;
  tipo: string;
  resultadoCalculado: SemaforoView;
  resultadoFinal: SemaforoView;
  evaluador: string;
  derivadoA: string | null;
  respuestas: RespuestaView[];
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

function asSemaforo(value: unknown, fallback: SemaforoView): SemaforoView {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.toUpperCase();

  if (
    normalized === "ROJO" ||
    normalized === "AMARILLO" ||
    normalized === "VERDE"
  ) {
    return normalized as SemaforoView;
  }

  return fallback;
}

function getEvaluadorName(value: unknown, fallback: string) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  if (value && typeof value === "object") {
    const maybeUser = value as {
      nombre?: string;
      name?: string;
      email?: string;
    };

    return maybeUser.nombre ?? maybeUser.name ?? maybeUser.email ?? fallback;
  }

  return fallback;
}

function getPacienteId(raw: TriajeApi) {
  if (raw.pacienteId) {
    return String(raw.pacienteId);
  }

  if (raw.paciente?.id) {
    return String(raw.paciente.id);
  }

  return null;
}

function formatPreguntaKey(key: string) {
  const formatted = key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .trim();

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function formatRespuestaValue(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "No registrado";
  }

  if (typeof value === "boolean") {
    return value ? "Sí" : "No";
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return "Sin datos";
    }

    return value.map((item) => formatRespuestaValue(item)).join(", ");
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);

    if (entries.length === 0) {
      return "Sin datos";
    }

    return entries
      .map(([key, item]) => `${formatPreguntaKey(key)}: ${formatRespuestaValue(item)}`)
      .join("\n");
  }

  return String(value);
}

function normalizeRespuestas(value: unknown): RespuestaView[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.map((item, index) => {
      if (typeof item === "string") {
        return {
          pregunta: `Respuesta ${index + 1}`,
          respuesta: item,
        };
      }

      if (item && typeof item === "object") {
        const objectItem = item as {
          pregunta?: string;
          question?: string;
          label?: string;
          respuesta?: unknown;
          answer?: unknown;
          value?: unknown;
        };

        return {
          pregunta:
            objectItem.pregunta ??
            objectItem.question ??
            objectItem.label ??
            `Respuesta ${index + 1}`,
          respuesta: formatRespuestaValue(
            objectItem.respuesta ??
              objectItem.answer ??
              objectItem.value ??
              item
          ),
        };
      }

      return {
        pregunta: `Respuesta ${index + 1}`,
        respuesta: formatRespuestaValue(item),
      };
    });
  }

  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).map(
      ([key, item]) => ({
        pregunta: formatPreguntaKey(key),
        respuesta: formatRespuestaValue(item),
      })
    );
  }

  return [];
}

function normalizePaciente(
  raw: PacienteApi,
  fallback: PacienteView
): PacienteView {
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

function normalizePacienteFromTriaje(raw: TriajeApi): PacienteView | null {
  if (!raw.paciente) {
    return null;
  }

  const fallback = mockPacientes[0];

  return {
    ...fallback,
    id: String(raw.paciente.id ?? raw.pacienteId ?? fallback.id),
    nombre: raw.paciente.nombre ?? raw.paciente.name ?? fallback.nombre,
    edad: asNumber(raw.paciente.edad, fallback.edad),
    categoria: asTypedString<PacienteView["categoria"]>(
      raw.paciente.categoria,
      fallback.categoria
    ),
    sectorVivienda:
      raw.paciente.sectorVivienda ?? fallback.sectorVivienda,
    motivoConsulta:
      raw.paciente.motivoConsulta ?? fallback.motivoConsulta,
    status: asTypedString<PacienteView["status"]>(
      raw.paciente.status,
      fallback.status
    ),
  };
}

function normalizeTriaje(raw: TriajeApi, id: string): TriajeDetailView {
  const fallback =
    mockTriajes.find((item) => String(item.id) === String(id)) ??
    mockTriajes[0];

  return {
    id: String(raw.id ?? fallback.id),
    pacienteId: getPacienteId(raw) ?? String(fallback.pacienteId),
    fecha:
      raw.fecha ??
      raw.fechaAplicacion ??
      raw.createdAt ??
      fallback.fecha,
    tipo: raw.tipo ?? raw.tipoTriaje ?? fallback.tipo,
    resultadoCalculado: asSemaforo(
      raw.resultadoCalculado ?? raw.semaforo ?? raw.resultado,
      fallback.resultadoCalculado
    ),
    resultadoFinal: asSemaforo(
      raw.resultadoFinal ?? raw.semaforo ?? raw.resultado,
      fallback.resultadoFinal
    ),
    evaluador: getEvaluadorName(
      raw.evaluador ??
        raw.evaluadorNombre ??
        raw.psicologo ??
        raw.psicologoAsignado,
      fallback.evaluador
    ),
    derivadoA: raw.derivadoA ?? raw.derivacion ?? fallback.derivadoA ?? null,
    respuestas: normalizeRespuestas(
      raw.respuestas ?? raw.answers ?? raw.detalle
    ),
  };
}

export default function TriajeDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [triaje, setTriaje] = useState<TriajeDetailView | null>(null);
  const [paciente, setPaciente] = useState<PacienteView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadTriaje() {
      if (!id) {
        setIsLoading(false);
        return;
      }

      try {
        const triajeApi = await getTriajeById(id);

        if (!isMounted) return;

        const triajeNormalizado = normalizeTriaje(triajeApi, id);
        setTriaje(triajeNormalizado);
        setUsingFallback(false);

        const pacienteFromTriaje = normalizePacienteFromTriaje(triajeApi);

        if (pacienteFromTriaje) {
          setPaciente(pacienteFromTriaje);
          return;
        }

        if (triajeNormalizado.pacienteId) {
          try {
            const pacienteApi = await getPacienteById(
              triajeNormalizado.pacienteId
            );

            if (!isMounted) return;

            const fallbackPaciente =
              mockPacientes.find(
                (item) =>
                  String(item.id) === String(triajeNormalizado.pacienteId)
              ) ?? mockPacientes[0];

            setPaciente(normalizePaciente(pacienteApi, fallbackPaciente));
          } catch {
            if (!isMounted) return;

            const fallbackPaciente = mockPacientes.find(
              (item) =>
                String(item.id) === String(triajeNormalizado.pacienteId)
            );

            setPaciente(fallbackPaciente ?? null);
          }
        }
      } catch (error) {
        console.error("Error cargando triaje:", error);

        if (!isMounted) return;

        const fallbackTriaje = mockTriajes.find(
          (item) => String(item.id) === String(id)
        );

        if (!fallbackTriaje) {
          setError("No se pudo cargar el triaje seleccionado.");
          setTriaje(null);
          setPaciente(null);
          setUsingFallback(true);
          return;
        }

        setTriaje(normalizeTriaje(fallbackTriaje, id));

        const fallbackPaciente =
          mockPacientes.find(
            (item) => String(item.id) === String(fallbackTriaje.pacienteId)
          ) ?? null;

        setPaciente(fallbackPaciente);
        setUsingFallback(true);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadTriaje();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const backHref = paciente
    ? `/pacientes/${paciente.id}`
    : triaje?.pacienteId
      ? `/pacientes/${triaje.pacienteId}`
      : "/pacientes";

  if (isLoading) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando detalle del triaje...
          </p>
        </div>
      </AppShell>
    );
  }

  if (error || !triaje) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-lg font-bold text-red-800">
            No se pudo cargar el triaje
          </h1>
          <p className="mt-2 text-sm text-red-700">
            {error || "Intenta nuevamente."}
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {usingFallback ? (
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800">
            Mostrando información de respaldo mock.
          </div>
        ) : null}

        <div>
          <Link
            href={backHref}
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
                <InfoItem
                  label="Sector vivienda"
                  value={paciente.sectorVivienda}
                />
                <InfoItem
                  label="Motivo de consulta"
                  value={paciente.motivoConsulta}
                />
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
              <InfoItem label="Fecha" value={formatDate(triaje.fecha)} />

              <InfoItem label="Evaluador" value={triaje.evaluador} />

              <InfoItem
                label="Resultado calculado"
                value={triaje.resultadoCalculado ?? "No disponible"}
              />

              <InfoItem
                label="Resultado final"
                value={triaje.resultadoFinal ?? "No disponible"}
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

          {triaje.respuestas.length === 0 ? (
            <p className="mt-2 text-sm leading-6 text-gray-500">
              El backend no devolvió respuestas detalladas para este triaje.
              Por ahora se muestra el resumen clínico disponible.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-gray-100">
              {triaje.respuestas.map((respuesta, index) => (
                <div key={`${respuesta.pregunta}-${index}`} className="py-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    {respuesta.pregunta}
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm font-medium leading-6 text-gray-800">
                    {respuesta.respuesta}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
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