"use client";

import { useEffect, useState } from "react";
import { clearSession } from "@/services/session";
import {
  canViewAlertas,
  canViewDashboard,
  canViewPacientes,
  canViewPsicologos,
  getCurrentUserRole,
  canViewTriajes,
  type UserRole,
} from "@/services/permissions";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  HeartPulse,
  FileText,
  LogOut,
  User,
  Users,
  MapPin,
} from "lucide-react";
import { useCampamento, campamentos } from "@/contexts/CampamentoContext";

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
    canView: canViewDashboard,
  },
  {
    name: "Pacientes",
    href: "/pacientes",
    icon: Users,
    canView: canViewPacientes,
  },
  {
    name: "Alertas",
    href: "/alertas",
    icon: AlertTriangle,
    canView: canViewAlertas,
  },
  {
    name: "Triajes",
    href: "/triajes",
    icon: FileText,
    canView: canViewTriajes,
  },
  {
    name: "Psicólogos",
    href: "/admin/psicologos",
    icon: HeartPulse,
    canView: canViewPsicologos,
  },
  {
    name: "Campamentos",
    href: "/admin/campamentos",
    icon: MapPin,
    canView: (role: UserRole) => role === "ADMIN", // <-- AGREGADO: Solo visible para ADMIN
  },
  {
    name: "Perfil",
    href: "/perfil",
    icon: User,
    canView: () => true,
  },
];

function getRoleLabel(role: UserRole) {
  if (role === "ADMIN") return "Administrador";
  if (role === "COORDINADOR") return "Coordinador";
  if (role === "SUPERVISOR") return "Supervisor";
  if (role === "PSICOLOGO") return "Psicólogo";

  return "Usuario";
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { campamentoActual, setCampamentoActual } = useCampamento();

  const [role, setRole] = useState<UserRole>("UNKNOWN");

  useEffect(() => {
    setRole(getCurrentUserRole());
  }, []);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  const visibleNavigation = navigation.filter((item) => item.canView(role));

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-gray-200 bg-white lg:block">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-gray-100 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Activity className="h-6 w-6" />
          </div>

          <div>
            <p className="text-lg font-bold text-gray-900">App PAP</p>
            <p className="text-xs text-gray-500">Seguimiento psicológico</p>
          </div>
        </div>

        {/* Navegación */}
        <nav className="flex-1 space-y-1 px-4 py-6">
          {visibleNavigation.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={[
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                ].join(" ")}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Selector de Campamento y Logout */}
        <div className="space-y-3 border-t border-gray-100 p-4">
          {/* Selector de Campamento */}
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm font-semibold text-gray-900">
              Refugio San José
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {getRoleLabel(role)}
            </p>
          </div>

          {/* Botón de Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </aside>
  );
}