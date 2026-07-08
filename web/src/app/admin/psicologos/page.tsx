"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ShieldAlert, UserCheck, UserX, UsersRound } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { getPsicologos, type PsicologoApi } from "@/services/psicologos";

type RolFiltro =
  | "TODOS"
  | "PSICOLOGO"
  | "COORDINADOR"
  | "SUPERVISOR"
  | "ADMIN";

type EstadoFiltro = "TODOS" | "ACTIVO" | "INACTIVO";

type PsicologoView = {
  id: string;
  nombre: string;
  email: string;
  rol: "ADMIN" | "COORDINADOR" | "SUPERVISOR" | "PSICOLOGO";
  estado: "ACTIVO" | "INACTIVO";
  titulo: string;
  numeroPsicologo: string;
  cedula: string;
  especializacion: string;
  comision: string;
  casosAsignados: number;
  casosRojos: number;
  ultimoAcceso: string;
};

const initialRolFiltro: RolFiltro = "TODOS";
const initialEstadoFiltro: EstadoFiltro = "TODOS";

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "No disponible";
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

function normalizeRolValue(value: unknown, fallback: PsicologoView["rol"]) {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.toUpperCase();

  if (
    normalized === "ADMIN" ||
    normalized === "COORDINADOR" ||
    normalized === "SUPERVISOR" ||
    normalized === "PSICOLOGO"
  ) {
    return normalized as PsicologoView["rol"];
  }

  return fallback;
}

function normalizeEstadoValue(
  value: unknown,
  fallback: PsicologoView["estado"]
) {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.toUpperCase();

  if (normalized === "ACTIVE") {
    return "ACTIVO" as PsicologoView["estado"];
  }

  if (normalized === "INACTIVE") {
    return "INACTIVO" as PsicologoView["estado"];
  }

  if (normalized === "ACTIVO" || normalized === "INACTIVO") {
    return normalized as PsicologoView["estado"];
  }

  return fallback;
}

function getEstadoClass(estado: string) {
  if (estado === "ACTIVO") {
    return "bg-green-100 text-green-700";
  }

  return "bg-gray-100 text-gray-600";
}

function getRolClass(rol: string) {
  if (rol === "ADMIN") {
    return "bg-purple-100 text-purple-700";
  }

  if (rol === "COORDINADOR" || rol === "SUPERVISOR") {
    return "bg-blue-100 text-blue-700";
  }

  return "bg-gray-100 text-gray-700";
}

function getPsicologoNombre(raw: PsicologoApi) {
  return (
    raw.nombre ??
    raw.name ??
    raw.usuario?.nombre ??
    raw.usuario?.name ??
    raw.user?.nombre ??
    raw.user?.name ??
    raw.cuenta?.nombre ??
    raw.cuenta?.name ??
    "Psicólogo sin nombre"
  );
}

function getPsicologoEmail(raw: PsicologoApi) {
  return (
    raw.email ??
    raw.usuarioEmail ??
    raw.usuario?.email ??
    raw.user?.email ??
    raw.cuenta?.email ??
    "No disponible"
  );
}

function getPsicologoRol(raw: PsicologoApi) {
  return (
    raw.rol ??
    raw.role ??
    raw.usuario?.rol ??
    raw.usuario?.role ??
    raw.user?.rol ??
    raw.user?.role ??
    raw.cuenta?.rol ??
    raw.cuenta?.role
  );
}

function normalizePsicologo(raw: PsicologoApi, index: number): PsicologoView {
  return {
    id: String(raw.id ?? `psicologo-${index}`),
    nombre: getPsicologoNombre(raw),
    email: getPsicologoEmail(raw),
    rol: normalizeRolValue(getPsicologoRol(raw), "PSICOLOGO"),
    estado: normalizeEstadoValue(raw.estado ?? raw.status, "ACTIVO"),
    titulo: raw.titulo ?? "No disponible",
    numeroPsicologo: raw.numeroPsicologo ?? "No disponible",
    cedula: raw.cedula ?? "No disponible",
    especializacion: raw.especializacion ?? "No disponible",
    comision: raw.comision ?? "No disponible",
    casosAsignados: asNumber(raw.casosAsignados, 0),
    casosRojos: asNumber(raw.casosRojos, 0),
    ultimoAcceso:
      raw.ultimoAcceso ??
      raw.updatedAt ??
      raw.createdAt ??
      new Date().toISOString(),
  };
}

export default function PsicologosPage() {
  const [rolFiltro, setRolFiltro] =
    useState<RolFiltro>(initialRolFiltro);

  const [estadoFiltro, setEstadoFiltro] =
    useState<EstadoFiltro>(initialEstadoFiltro);

  const [psicologos, setPsicologos] =
    useState<PsicologoView[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadPsicologos() {
      setError("");

      try {
        const psicologosApi = await getPsicologos();

        if (!isMounted) return;

        const psicologosNormalizados = psicologosApi
          .map((psicologo, index) => normalizePsicologo(psicologo, index))
          .sort((a, b) => b.casosRojos - a.casosRojos);

        setPsicologos(psicologosNormalizados);
      } catch (error) {
        console.error("Error cargando psicólogos:", error);

        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "No se pudieron cargar los psicólogos.";

        setError(message);
        setPsicologos([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPsicologos();

    return () => {
      isMounted = false;
    };
  }, []);

  const psicologosFiltrados = useMemo(() => {
    return psicologos
      .filter((psicologo) => {
        if (rolFiltro === "TODOS") {
          return true;
        }

        return String(psicologo.rol) === rolFiltro;
      })
      .filter((psicologo) => {
        if (estadoFiltro === "TODOS") {
          return true;
        }

        return String(psicologo.estado) === estadoFiltro;
      })
      .sort((a, b) => b.casosRojos - a.casosRojos);
  }, [psicologos, rolFiltro, estadoFiltro]);

  const activos = psicologosFiltrados.filter(
    (psicologo) => psicologo.estado === "ACTIVO"
  ).length;

  const inactivos = psicologosFiltrados.filter(
    (psicologo) => psicologo.estado === "INACTIVO"
  ).length;

  const casosRojos = psicologosFiltrados.reduce(
    (total, psicologo) => total + psicologo.casosRojos,
    0
  );

  function handleLimpiarFiltros() {
    setRolFiltro(initialRolFiltro);
    setEstadoFiltro(initialEstadoFiltro);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UsersRound className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Psicólogos
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Administración del equipo clínico y carga de casos.
              </p>
            </div>
          </div>

          <Link
            href="/admin/psicologos/nuevo"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Nuevo psicólogo
          </Link>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        ) : null}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Activos
                </p>
                <p className="mt-2 text-3xl font-bold text-green-900">
                  {isLoading ? "..." : activos}
                </p>
              </div>

              <UserCheck className="h-6 w-6 text-green-700" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Inactivos
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {isLoading ? "..." : inactivos}
                </p>
              </div>

              <UserX className="h-6 w-6 text-gray-500" />
            </div>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-red-700">
                  Casos rojos asignados
                </p>
                <p className="mt-2 text-3xl font-bold text-red-900">
                  {isLoading ? "..." : casosRojos}
                </p>
              </div>

              <ShieldAlert className="h-6 w-6 text-red-700" />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Rol
              </label>

              <select
                value={rolFiltro}
                onChange={(event) =>
                  setRolFiltro(event.target.value as RolFiltro)
                }
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              >
                <option value="TODOS">Todos</option>
                <option value="PSICOLOGO">Psicólogo</option>
                <option value="COORDINADOR">Coordinador</option>
                <option value="SUPERVISOR">Supervisor</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Estado
              </label>

              <select
                value={estadoFiltro}
                onChange={(event) =>
                  setEstadoFiltro(event.target.value as EstadoFiltro)
                }
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              >
                <option value="TODOS">Todos</option>
                <option value="ACTIVO">Activo</option>
                <option value="INACTIVO">Inactivo</option>
              </select>
            </div>

            <div className="flex items-end gap-3">
              <button
                type="button"
                onClick={handleLimpiarFiltros}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
              >
                Limpiar
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Equipo clínico
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Vista administrativa de psicólogos, roles y carga asignada.
            </p>
          </div>

          {isLoading ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">
                Cargando psicólogos...
              </p>
            </div>
          ) : psicologosFiltrados.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-gray-700">
                {psicologos.length === 0
                  ? "Todavía no hay psicólogos registrados."
                  : "No hay psicólogos que coincidan con los filtros."}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {psicologos.length === 0
                  ? "Cuando se registren psicólogos, aparecerán en esta tabla."
                  : "Prueba cambiando el rol o el estado seleccionado."}
              </p>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleLimpiarFiltros}
                  className="inline-flex rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
                >
                  Limpiar filtros
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Nombre</th>
                    <th className="px-6 py-4 font-semibold">Email</th>
                    <th className="px-6 py-4 font-semibold">Rol</th>
                    <th className="px-6 py-4 font-semibold">Estado</th>
                    <th className="px-6 py-4 font-semibold">Casos</th>
                    <th className="px-6 py-4 font-semibold">Rojos</th>
                    <th className="px-6 py-4 font-semibold">
                      Último acceso
                    </th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Acción
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {psicologosFiltrados.map((psicologo) => (
                    <tr
                      key={String(psicologo.id)}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">
                          {psicologo.nombre}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          ID: {psicologo.id}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {psicologo.email}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={[
                            "rounded-full px-2.5 py-1 text-xs font-bold",
                            getRolClass(psicologo.rol),
                          ].join(" ")}
                        >
                          {psicologo.rol}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={[
                            "rounded-full px-2.5 py-1 text-xs font-bold",
                            getEstadoClass(psicologo.estado),
                          ].join(" ")}
                        >
                          {psicologo.estado}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-semibold text-gray-900">
                        {psicologo.casosAsignados}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={
                            psicologo.casosRojos > 0
                              ? "font-bold text-red-700"
                              : "font-semibold text-gray-500"
                          }
                        >
                          {psicologo.casosRojos}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {formatDate(psicologo.ultimoAcceso)}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/psicologos/${psicologo.id}/editar`}
                          className="font-semibold text-blue-600 hover:text-blue-700"
                        >
                          Editar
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
