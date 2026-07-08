"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

export default function NuevoPsicologoPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    estado: "ACTIVO",
  });
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock: simular guardado con rol fijo PSICOLOGO
    console.log("Nuevo psicólogo:", { ...formData, rol: "PSICOLOGO" });
    setSuccess(true);
    setTimeout(() => {
      router.push("/admin/psicologos");
    }, 1500);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link
            href="/admin/psicologos"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <UserPlus className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Nuevo psicólogo</h1>
            <p className="mt-1 text-sm text-gray-500">
              Registrar un nuevo miembro del equipo clínico.
            </p>
          </div>
        </div>

        {/* Mensaje de éxito */}
        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-semibold text-green-800">
              ✓ Psicólogo registrado exitosamente (mock). Redirigiendo...
            </p>
          </div>
        )}

        {/* Formulario */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          {/* Rol fijo (no editable) */}
          <div className="mb-5 rounded-xl bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900">
              Rol asignado: <span className="font-bold">PSICOLOGO</span>
            </p>
            <p className="mt-1 text-xs text-blue-700">
              Este usuario tendrá permisos de psicólogo para atender pacientes y realizar triajes.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Nombre completo
              </label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                placeholder="Lic. María Pérez"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Correo electrónico
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                placeholder="maria.perez@app-pap.org"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Estado
              </label>
              <select
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              >
                <option value="ACTIVO">Activo</option>
                <option value="INACTIVO">Inactivo</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
            <Link
              href="/admin/psicologos"
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Guardar psicólogo
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}