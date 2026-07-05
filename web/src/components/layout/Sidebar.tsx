"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  FileText,
  HeartPulse,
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
  },
  {
    name: "Pacientes",
    href: "/pacientes",
    icon: Users,
  },
  {
    name: "Alertas",
    href: "/alertas",
    icon: AlertTriangle,
  },
  {
    name: "Psicólogos",
    href: "/admin/psicologos",
    icon: HeartPulse,
  },
  {
    name: "Triajes",
    href: "/triajes",
    icon: FileText,
  },
  {
    name: "Perfil",
    href: "/perfil",
    icon: User,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { campamentoActual, setCampamentoActual } = useCampamento();

  function handleLogout() {
    document.cookie = "app_pap_mock_session=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "app_pap_mock_role=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "app_pap_mock_user=; path=/; max-age=0; SameSite=Lax";

    router.replace("/login");
    router.refresh();
  }

  function handleCampamentoChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const selectedId = e.target.value;
    const selectedCamp = campamentos.find(c => c.id === selectedId);
    if (selectedCamp) {
      setCampamentoActual(selectedCamp);
    }
  }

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
          {navigation.map((item) => {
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
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 mb-2">
              <MapPin className="h-4 w-4" />
              Campamento / Refugio
            </label>
            <select
              value={campamentoActual.id}
              onChange={handleCampamentoChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
            >
              {campamentos.map((camp) => (
                <option key={camp.id} value={camp.id}>
                  {camp.nombre}
                </option>
              ))}
            </select>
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