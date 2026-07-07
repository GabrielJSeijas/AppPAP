"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  FileText,
  User,
  Users,
} from "lucide-react";

const mobileNavigation = [
  {
    name: "Inicio",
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

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white px-2 py-2 shadow-lg lg:hidden">
      <div className="grid grid-cols-5 gap-1">
        {mobileNavigation.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={[
                "flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold transition",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
              ].join(" ")}
            >
              <Icon className="h-5 w-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}