"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserCog } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentUser } from "@/services/auth";
import { getStoredUser } from "@/services/session";

type UserData = {
  id?: string;
  nombre?: string;
  name?: string;
  email?: string;
  titulo?: string;
  numeroPsicologo?: string;
  cedula?: string;
  especializacion?: string;
  comision?: string;
};

export default function EditarPerfilPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    titulo: "",
    numeroPsicologo: "",
    cedula: "",
    especializacion: "",
    comision: "",
  });
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUserData() {
      try {
        const user = await getCurrentUser();
        const userData = user || getStoredUser();
        
        if (userData) {
          setFormData({
            nombre: userData.nombre || userData.name || "",
            email: userData.email || "",
            titulo: userData.titulo || "",
            numeroPsicologo: userData.numeroPsicologo || "",
            cedula: userData.cedula || "",
            especializacion: userData.especializacion || "",
            comision: userData.comision || "",
          });
        }
      } catch (error) {
        console.error("Error cargando datos del usuario:", error);
      } finally {
        setLoading(false);
      }
    }

    loadUserData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // TODO: Cuando Gabriel tenga el endpoint, reemplazar esto con:
      // await updateProfile(formData);
      
      console.log("Actualizar perfil:", formData);
      setSuccess(true);
      
      setTimeout(() => {
        router.push("/perfil");
      }, 1500);
    } catch (error) {
      console.error("Error actualizando perfil:", error);
      alert("Error al actualizar el perfil. Intenta de nuevo.");
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center py-20">
          <p className="text-gray-500">Cargando...</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link
            href="/perfil"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <UserCog className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Editar perfil</h1>
            <p className="mt-1 text-sm text-gray-500">
              Modifica tu información profesional y de contacto.
            </p>
          </div>
        </div>

        {/* Mensaje de éxito */}
        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-semibold text-green-800">
              ✓ Perfil actualizado exitosamente. Redirigiendo...
            </p>
          </div>
        )}

        {/* Formulario */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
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
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Título profesional
              </label>
              <input
                type="text"
                name="titulo"
                value={formData.titulo}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                placeholder="Lic. en Psicología"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Número de psicólogo
              </label>
              <input
                type="text"
                name="numeroPsicologo"
                value={formData.numeroPsicologo}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Cédula
              </label>
              <input
                type="text"
                name="cedula"
                value={formData.cedula}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Especialización
              </label>
              <input
                type="text"
                name="especializacion"
                value={formData.especializacion}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                placeholder="Psicología clínica infantil"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-semibold text-gray-700">
                Comisión / área
              </label>
              <input
                type="text"
                name="comision"
                value={formData.comision}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                placeholder="Triaje y evaluación"
              />
            </div>
          </div>

          {/* Nota informativa */}
          <div className="mt-6 rounded-xl bg-blue-50 p-4">
            <p className="text-xs text-blue-800">
              <strong>Nota:</strong> El rol y estado no son editables desde esta sección. 
              Estos campos son administrados por el equipo de coordinación.
            </p>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
            <Link
              href="/perfil"
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}