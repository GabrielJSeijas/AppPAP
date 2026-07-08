"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  FileText,
  HeartPulse,
  User,
  Users,
} from "lucide-react";
import {
  canViewAlertas,
  canViewDashboard,
  canViewPacientes,
  canViewPsicologos,
  canViewTriajes,
  getCurrentUserRole,
  type UserRole,
} from "@/services/permissions";

const mobileNavigation = [
  {
    name: "Inicio",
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
    name: "Psicólogos",
    href: "/admin/psicologos",
    icon: HeartPulse,
    canView: canViewPsicologos,
  },
  {
    name: "Triajes",
    href: "/triajes",
    icon: FileText,
    canView: canViewTriajes,
  },
  {
    name: "Perfil",
    href: "/perfil",
    icon: User,
    canView: () => true,
  },
];

export function MobileNav() {
  const pathname = usePathname();
  const [role, setRole] = useState<UserRole>("UNKNOWN");

  useEffect(() => {
    setRole(getCurrentUserRole());
  }, []);

  const visibleNavigation = mobileNavigation.filter((item) =>
    item.canView(role)
  );

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white px-2 py-2 shadow-lg lg:hidden">
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `repeat(${visibleNavigation.length}, minmax(0, 1fr))`,
        }}
      >
        {visibleNavigation.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={[
                "flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-semibold transition",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
              ].join(" ")}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}