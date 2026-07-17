"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  BadgeCheck,
  BriefcaseBusiness,
  Mail,
  LogOut,
  Shield,
  UserRound,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { getStoredUser, clearSession } from "@/services/session";
import { getCurrentUser } from "@/services/auth";

type StoredUser = {
  id?: string;
  nombre?: string;
  name?: string;
  email?: string;
  rol?: string;
  role?: string;
  estado?: string;
  titulo?: string;
  numeroPsicologo?: string;
  cedula?: string;
  especializacion?: string;
  comision?: string;
  casosAsignados?: number;
  casosRojos?: number;
  lastLoginAt?: string | null;
};

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "No disponible";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "No disponible";
  }

  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getRolClass(rol: string) {
  if (rol === "ADMIN") {
    return "bg-purple-100 text-purple-700";
  }

  if (rol === "SUPERVISOR" || rol === "COORDINADOR") {
    return "bg-blue-100 text-blue-700";
  }

  if (rol === "PSICOLOGO") {
    return "bg-teal-100 text-teal-700";
  }

  return "bg-gray-100 text-gray-700";
}

function getEstadoClass(estado: string) {
  if (estado === "ACTIVO") {
    return "bg-green-100 text-green-700";
  }

  return "bg-gray-100 text-gray-600";
}

function asNumber(value: unknown, fallback: number) {
  const parsed = Number(value);

  if (Number.isFinite(parsed)) {
    return parsed;
  }

  return fallback;
}

function normalizeRol(value: unknown) {
  if (typeof value !== "string") {
    return "PSICOLOGO";
  }

  const normalized = value.toUpperCase();

  if (
    normalized === "ADMIN" ||
    normalized === "COORDINADOR" ||
    normalized === "SUPERVISOR" ||
    normalized === "PSICOLOGO"
  ) {
    return normalized;
  }

  return "PSICOLOGO";
}

function normalizeEstado(value: unknown) {
  if (typeof value !== "string") {
    return "ACTIVO";
  }

  const normalized = value.toUpperCase();

  if (normalized === "ACTIVE") {
    return "ACTIVO";
  }

  if (normalized === "INACTIVE") {
    return "INACTIVO";
  }

  if (normalized === "ACTIVO" || normalized === "INACTIVO") {
    return normalized;
  }

  return "ACTIVO";
}

export default function PerfilPage() {
  const router = useRouter();
  const [storedUser, setStoredUser] = useState<StoredUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  useEffect(() => {
    async function loadProfile() {
      try {
        const user = await getCurrentUser();

        setStoredUser(user);
      } catch {
        const fallbackUser = getStoredUser() as StoredUser | null;

        if (!fallbackUser) {
          clearSession();
          router.replace("/login");
          return;
        }

        setStoredUser(fallbackUser);
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  const psicologo = useMemo(() => {
    if (!storedUser) return null;

    const rol = normalizeRol(storedUser.rol ?? storedUser.role);

    const nombre =
      storedUser.nombre ??
      storedUser.name ??
      (rol === "ADMIN" ? "Administrador App PAP" : "Usuario App PAP");

    return {
      id: storedUser.id ?? "usuario-actual",
      nombre,
      titulo:
        storedUser.titulo ??
        (rol === "ADMIN"
          ? "Administrador de plataforma"
          : rol === "COORDINADOR" || rol === "SUPERVISOR"
            ? "Coordinador clínico"
            : "Psicólogo registrado"),
      email: storedUser.email ?? "No disponible",
      rol,
      estado: normalizeEstado(storedUser.estado),
      casosAsignados: asNumber(storedUser.casosAsignados, 0),
      casosRojos: asNumber(storedUser.casosRojos, 0),
      numeroPsicologo: storedUser.numeroPsicologo ?? "No disponible",
      cedula: storedUser.cedula ?? "No disponible",
      especializacion: storedUser.especializacion ?? "No disponible",
      comision: storedUser.comision ?? "No disponible",
      ultimoAcceso: storedUser.lastLoginAt ?? null,
    };
  }, [storedUser]);

  if (isLoading) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando información de perfil...
          </p>
        </div>
      </AppShell>
    );
  }

  if (!psicologo) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            No hay información de perfil disponible.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <UserRound className="h-8 w-8" />
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Perfil profesional
                </p>

                <h1 className="mt-1 text-3xl font-bold text-gray-900">
                  {psicologo.nombre}
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  {psicologo.titulo}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span
                    className={[
                      "rounded-full px-2.5 py-1 text-xs font-bold",
                      getRolClass(psicologo.rol),
                    ].join(" ")}
                  >
                    {psicologo.rol}
                  </span>

                  <span
                    className={[
                      "rounded-full px-2.5 py-1 text-xs font-bold",
                      getEstadoClass(psicologo.estado),
                    ].join(" ")}
                  >
                    {psicologo.estado}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              {/* BOTÓN EDITAR PERFIL ACTIVADO */}
              <Link
                href="/perfil/editar"
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Editar perfil
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
              >
                <LogOut className="h-4 w-4" />
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Casos asignados
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {psicologo.casosAsignados}
                </p>
              </div>

              <BriefcaseBusiness className="h-6 w-6 text-gray-500" />
            </div>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-red-700">
                  Casos rojos
                </p>
                <p className="mt-2 text-3xl font-bold text-red-900">
                  {psicologo.casosRojos}
                </p>
              </div>

              <Shield className="h-6 w-6 text-red-700" />
            </div>
          </div>

          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Estado
                </p>
                <p className="mt-2 text-3xl font-bold text-green-900">
                  {psicologo.estado}
                </p>
              </div>

              <Activity className="h-6 w-6 text-green-700" />
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <BadgeCheck className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Datos profesionales
                </h2>
                <p className="text-sm text-gray-500">
                  Información de registro del usuario.
                </p>
              </div>
            </div>

            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
              <InfoItem label="Nombre completo" value={psicologo.nombre} />
              <InfoItem label="Título" value={psicologo.titulo} />
              <InfoItem
                label="Número de psicólogo"
                value={psicologo.numeroPsicologo}
              />
              <InfoItem label="Cédula" value={psicologo.cedula} />
              <InfoItem
                label="Especialización"
                value={psicologo.especializacion}
              />
              <InfoItem label="Comisión / área" value={psicologo.comision} />
            </dl>
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50 text-gray-600">
                  <Mail className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Cuenta
                  </h2>
                  <p className="text-sm text-gray-500">
                    Acceso y credenciales.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <InfoItem label="Email" value={psicologo.email} />
                <InfoItem label="Rol" value={psicologo.rol} />
                <InfoItem label="Estado" value={psicologo.estado} />
                <InfoItem
                  label="Último acceso"
                  value={formatDate(psicologo.ultimoAcceso)}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
              <h2 className="font-bold text-yellow-900">
                Nota de privacidad
              </h2>
              <p className="mt-2 text-sm leading-6 text-yellow-800">
                Los datos profesionales se muestran para validar identidad,
                asignación de casos y trazabilidad clínica dentro de la
                plataforma.
              </p>
            </section>
          </aside>
        </section>
      </div>
    </AppShell>
  );
}

type InfoItemProps = {
  label: string;
  value: string | number;
};

function InfoItem({ label, value }: InfoItemProps) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">
        {value}
      </dd>
    </div>
  );
}