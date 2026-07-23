"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, UsersRound } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  getPsicologos,
  setPsicologoEstado,
  type PsicologoApi,
} from "@/services/psicologos";
import { getStoredUser } from "@/services/session";
import {
  canCreatePsicologos,
  canDeletePsicologos,
  canManagePsicologos,
  getCurrentUserRole,
  type UserRole,
} from "@/services/permissions";

function getRolClass(rol: string) {
  if (rol === "ADMIN") return "bg-purple-100 text-purple-700";
  if (rol === "SUPERVISOR" || rol === "COORDINADOR") return "bg-blue-100 text-blue-700";
  if (rol === "PSICOLOGO") return "bg-teal-100 text-teal-700";
  return "bg-gray-100 text-gray-700";
}

function getEstadoClass(estado: string) {
  if (estado === "ACTIVO" || estado === "ACTIVE") return "bg-green-100 text-green-700";
  return "bg-gray-100 text-gray-600";
}

function asNumber(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizePsicologo(raw: PsicologoApi) {
  return {
    id: String(raw.id ?? ""),
    nombre: raw.nombre ?? raw.name ?? raw.usuario?.nombre ?? raw.usuario?.name ?? "Sin nombre",
    email: raw.email ?? raw.user?.email ?? raw.usuario?.email ?? "Sin email",
    rol: (raw.rol ?? raw.role ?? raw.user?.role ?? raw.usuario?.rol ?? raw.usuario?.role ?? "PSICOLOGO").toUpperCase(),
    estado: raw.user?.isActive === false ? "INACTIVO" : (raw.estado ?? raw.status ?? "ACTIVO").toUpperCase(),
    titulo: raw.titulo ?? "No disponible",
    numeroPsicologo: raw.numeroPsicologo ?? "No disponible",
    cedula: raw.cedula ?? "No disponible",
    especializacion: raw.especializacion ?? "No disponible",
    campamentoId: raw.campamentoId ?? "No asignado", // <-- CAMBIADO AQUÍ
    casosAsignados: asNumber(raw.casosAsignados, 0),
    casosRojos: asNumber(raw.casosRojos, 0),
    ultimoAcceso: raw.user?.lastLoginAt ?? null,
  };
}

export default function PsicologosPage() {
  const [psicologos, setPsicologos] = useState<
    ReturnType<typeof normalizePsicologo>[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState<UserRole>("UNKNOWN");
  const [currentEmail, setCurrentEmail] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    // Se lee después del montaje (no en el render inicial) para que coincida
    // con el HTML generado por SSR, que no tiene acceso a localStorage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRole(getCurrentUserRole());
    setCurrentEmail(
      String(
        (getStoredUser() as { email?: string } | null)?.email ?? ""
      ).toLowerCase()
    );

    async function loadData() {
      try {
        const data = await getPsicologos();
        const normalized = data.map(normalizePsicologo);
        setPsicologos(normalized);
      } catch (err) {
        console.error("Error cargando psicólogos:", err);
        setError("No se pudieron cargar los psicólogos.");
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  async function toggleEstado(psicologo: ReturnType<typeof normalizePsicologo>) {
    const activating = psicologo.estado !== "ACTIVO";
    const confirmMessage = activating
      ? `¿Reactivar a ${psicologo.nombre}? Podrá volver a iniciar sesión.`
      : `¿Desactivar a ${psicologo.nombre}? No podrá iniciar sesión hasta que se reactive. Su historial clínico se conserva.`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    setUpdatingId(psicologo.id);
    setError("");

    try {
      await setPsicologoEstado(psicologo.id, activating);
      setPsicologos((current) =>
        current.map((item) =>
          item.id === psicologo.id
            ? { ...item, estado: activating ? "ACTIVO" : "INACTIVO" }
            : item
        )
      );
    } catch (err) {
      console.error("Error cambiando estado del psicólogo:", err);
      setError("No se pudo cambiar el estado del psicólogo.");
    } finally {
      setUpdatingId("");
    }
  }

  if (isLoading) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">Cargando psicólogos...</p>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      </AppShell>
    );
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
              <h1 className="text-3xl font-bold text-gray-900">Psicólogos</h1>
              <p className="mt-1 text-sm text-gray-500">
                Administración del equipo clínico y carga de casos.
              </p>
            </div>
          </div>

          {canCreatePsicologos(role) ? (
            <Link
              href="/admin/psicologos/nuevo"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Nuevo psicólogo
            </Link>
          ) : null}
        </div>

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">Equipo clínico</h2>
            <p className="mt-1 text-sm text-gray-500">
              Vista administrativa de psicólogos, roles y carga asignada.
            </p>
          </div>

          {psicologos.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-gray-700">
                No hay psicólogos registrados.
              </p>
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
                    <th className="px-6 py-4 font-semibold">Campamento</th> {/* <-- CAMBIADO */}
                    {canManagePsicologos(role) || canDeletePsicologos(role) ? (
                      <th className="px-6 py-4 text-right font-semibold">Acción</th>
                    ) : null}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {psicologos.map((psicologo) => (
                    <tr key={psicologo.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">{psicologo.nombre}</p>
                        <p className="mt-1 text-xs text-gray-400">ID: {psicologo.id}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{psicologo.email}</td>
                      <td className="px-6 py-4">
                        <span className={["rounded-full px-2.5 py-1 text-xs font-bold", getRolClass(psicologo.rol)].join(" ")}>
                          {psicologo.rol}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={["rounded-full px-2.5 py-1 text-xs font-bold", getEstadoClass(psicologo.estado)].join(" ")}>
                          {psicologo.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{psicologo.casosAsignados}</td>
                      <td className="px-6 py-4">
                        <span className={psicologo.casosRojos > 0 ? "font-bold text-red-700" : "font-semibold text-gray-500"}>
                          {psicologo.casosRojos}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{psicologo.campamentoId}</td> {/* <-- CAMBIADO */}
                      {canManagePsicologos(role) || canDeletePsicologos(role) ? (
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-4">
                            {canManagePsicologos(role) ? (
                              <Link
                                href={`/admin/psicologos/${psicologo.id}/editar`}
                                className="font-semibold text-blue-600 hover:text-blue-700"
                              >
                                Editar
                              </Link>
                            ) : null}
                            {canDeletePsicologos(role) &&
                            psicologo.email.toLowerCase() !== currentEmail ? (
                              <button
                                type="button"
                                onClick={() => toggleEstado(psicologo)}
                                disabled={updatingId === psicologo.id}
                                className={[
                                  "font-semibold disabled:cursor-not-allowed disabled:opacity-60",
                                  psicologo.estado === "ACTIVO"
                                    ? "text-red-600 hover:text-red-700"
                                    : "text-green-600 hover:text-green-700",
                                ].join(" ")}
                              >
                                {updatingId === psicologo.id
                                  ? "Guardando..."
                                  : psicologo.estado === "ACTIVO"
                                    ? "Desactivar"
                                    : "Activar"}
                              </button>
                            ) : null}
                          </div>
                        </td>
                      ) : null}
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