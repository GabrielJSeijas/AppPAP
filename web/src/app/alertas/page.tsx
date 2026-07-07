"use client";

import { useEffect, useState, type ComponentProps } from "react";
import Link from "next/link";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { mockAlertas, mockTriajes } from "@/lib/mockData";
import { SemaforoBadge } from "@/components/pacientes/SemaforoBadge";
import {
  atenderAlerta,
  getAlertas,
  type AlertaApi,
} from "@/services/alertas";

type SemaforoView = ComponentProps<typeof SemaforoBadge>["semaforo"];

type AlertaView = {
  id: string;
  pacienteId: string | null;
  triajeId: string | null;
  paciente: string;
  edad: number;
  categoria: string;
  riesgo: string;
  psicologo: string;
  fecha: string;
  semaforo: SemaforoView;
  estado: "ACTIVA" | "ATENDIDA";
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
  }).format(date);
}

function asNumber(value: unknown, fallback: number) {
  const parsed = Number(value);

  if (Number.isFinite(parsed)) {
    return parsed;
  }

  return fallback;
}

function asId(value: unknown) {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return null;
}

function getNombreFromObject(value: unknown, fallback: string) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  if (value && typeof value === "object") {
    const item = value as {
      nombre?: string;
      name?: string;
      email?: string;
    };

    return item.nombre ?? item.name ?? item.email ?? fallback;
  }

  return fallback;
}

function getPacienteId(raw: AlertaApi) {
  if (raw.pacienteId) {
    return String(raw.pacienteId);
  }

  if (raw.paciente && typeof raw.paciente === "object" && raw.paciente.id) {
    return String(raw.paciente.id);
  }

  return null;
}

function getTriajeId(raw: AlertaApi) {
  if (raw.triajeId) {
    return String(raw.triajeId);
  }

  if (raw.triaje?.id) {
    return String(raw.triaje.id);
  }

  return null;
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

function getEstado(raw: AlertaApi): "ACTIVA" | "ATENDIDA" {
  if (raw.atendida === true) {
    return "ATENDIDA";
  }

  const estado = raw.estado ?? raw.status;

  if (typeof estado === "string") {
    const normalized = estado.toUpperCase();

    if (
      normalized === "ATENDIDA" ||
      normalized === "ATENDIDO" ||
      normalized === "RESUELTA" ||
      normalized === "CERRADA"
    ) {
      return "ATENDIDA";
    }
  }

  return "ACTIVA";
}

function normalizeAlerta(raw: AlertaApi, index: number): AlertaView {
  const fallback =
    mockAlertas[index % mockAlertas.length] ?? {
      id: "mock-alerta",
      pacienteId: null,
      triajeId: null,
      paciente: "Paciente no disponible",
      edad: 0,
      categoria: "Sin categoría",
      riesgo: "Riesgo no especificado",
      psicologo: "No asignado",
      fecha: new Date().toISOString(),
    };

  const pacienteObject =
    raw.paciente && typeof raw.paciente === "object" ? raw.paciente : null;

  const triajeFallback = mockTriajes.find(
    (item) => String(item.id) === String(fallback.triajeId)
  );

  return {
    id: String(raw.id ?? fallback.id),
    pacienteId: getPacienteId(raw) ?? asId(fallback.pacienteId),
    triajeId: getTriajeId(raw) ?? asId(fallback.triajeId),
    paciente:
      raw.pacienteNombre ??
      getNombreFromObject(raw.paciente, fallback.paciente),
    edad: asNumber(raw.edad ?? pacienteObject?.edad, fallback.edad),
    categoria:
      raw.categoria ?? pacienteObject?.categoria ?? fallback.categoria,
    riesgo:
      raw.riesgo ??
      raw.motivo ??
      raw.descripcion ??
      raw.mensaje ??
      fallback.riesgo,
    psicologo:
      raw.psicologoNombre ??
      getNombreFromObject(raw.psicologo, fallback.psicologo),
    fecha:
      raw.fecha ??
      raw.fechaCreacion ??
      raw.createdAt ??
      fallback.fecha,
    semaforo: asSemaforo(
      raw.triaje?.resultadoFinal ??
        raw.triaje?.semaforo ??
        raw.triaje?.resultado,
      triajeFallback?.resultadoFinal ?? ("ROJO" as SemaforoView)
    ),
    estado: getEstado(raw),
  };
}

export default function AlertasPage() {
  const [alertas, setAlertas] = useState<AlertaView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [atendiendoId, setAtendiendoId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadAlertas() {
      try {
        const alertasApi = await getAlertas();

        if (!isMounted) return;

        const alertasNormalizadas = alertasApi
          .map((alerta, index) => normalizeAlerta(alerta, index))
          .sort(
            (a, b) =>
              new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
          );

        setAlertas(alertasNormalizadas);
        setUsingFallback(false);
      } catch (error) {
        console.error("Error cargando alertas:", error);

        if (!isMounted) return;

        const fallbackAlertas = [...mockAlertas]
          .map((alerta, index) => normalizeAlerta(alerta, index))
          .sort(
            (a, b) =>
              new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
          );

        setAlertas(fallbackAlertas);
        setUsingFallback(true);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadAlertas();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleAtender(id: string) {
    setAtendiendoId(id);
    setError("");

    try {
      await atenderAlerta(id);

      setAlertas((current) =>
        current.map((alerta) =>
          alerta.id === id ? { ...alerta, estado: "ATENDIDA" } : alerta
        )
      );
    } catch (error) {
      console.error("Error atendiendo alerta:", error);
      setError("No se pudo marcar la alerta como atendida.");
    } finally {
      setAtendiendoId(null);
    }
  }

  const alertasActivas = alertas.filter(
    (alerta) => alerta.estado !== "ATENDIDA"
  );

  const alertasAtendidas = alertas.filter(
    (alerta) => alerta.estado === "ATENDIDA"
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

        {usingFallback ? (
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800">
            Mostrando información de respaldo mock.
          </div>
        ) : null}

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        ) : null}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-semibold text-red-700">
              Alertas activas
            </p>
            <p className="mt-2 text-3xl font-bold text-red-900">
              {isLoading ? "..." : alertasActivas.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Pendientes
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {isLoading ? "..." : alertasActivas.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Atendidas
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {isLoading ? "..." : alertasAtendidas.length}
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

          {isLoading ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">
                Cargando alertas...
              </p>
            </div>
          ) : alertasActivas.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">
                No hay alertas pendientes.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {alertasActivas.map((alerta) => (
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

                        <SemaforoBadge semaforo={alerta.semaforo} />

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

                  <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                    {alerta.pacienteId ? (
                      <Link
                        href={`/pacientes/${alerta.pacienteId}`}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
                      >
                        Ver paciente
                      </Link>
                    ) : null}

                    {alerta.triajeId ? (
                      <Link
                        href={`/triajes/${alerta.triajeId}`}
                        className="rounded-xl bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
                      >
                        Revisar triaje
                      </Link>
                    ) : null}

                    <button
                      type="button"
                      disabled={atendiendoId === alerta.id}
                      onClick={() => handleAtender(alerta.id)}
                      className="rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {atendiendoId === alerta.id
                        ? "Marcando..."
                        : "Marcar atendida"}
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