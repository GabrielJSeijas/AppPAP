"use client";

import { useEffect, useState } from "react";
import { Plus, MapPin, Pencil } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  getCampamentos,
  createCampamento,
  updateCampamento,
  type CampamentoApi,
} from "@/services/campamentos";

export default function CampamentosPage() {
  const [campamentos, setCampamentos] = useState<CampamentoApi[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Estado para el modal de creación
  const [showModal, setShowModal] = useState(false);
  const [nombre, setNombre] = useState("");
  const [sector, setSector] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Estado para el modal de edición
  const [editingCampamento, setEditingCampamento] = useState<CampamentoApi | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editSector, setEditSector] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getCampamentos();
        setCampamentos(data);
      } catch (err) {
        console.error("Error cargando campamentos:", err);
        setError("No se pudieron cargar los campamentos.");
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) return;

    setIsCreating(true);
    try {
      await createCampamento({ 
        nombre: nombre.trim(), 
        sector: sector.trim() || undefined 
      });
      
      // Recargar la lista y cerrar modal
      const data = await getCampamentos();
      setCampamentos(data);
      setShowModal(false);
      setNombre("");
      setSector("");
    } catch (err) {
      console.error("Error creando campamento:", err);
      alert("No se pudo crear el campamento. Verifica los datos.");
    } finally {
      setIsCreating(false);
    }
  }

  function openEditModal(campamento: CampamentoApi) {
    setEditingCampamento(campamento);
    setEditNombre(campamento.nombre);
    setEditSector(campamento.sector ?? "");
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCampamento || !editNombre.trim()) return;

    setIsUpdating(true);
    try {
      await updateCampamento(editingCampamento.id, {
        nombre: editNombre.trim(),
        sector: editSector.trim() || undefined,
      });

      const data = await getCampamentos();
      setCampamentos(data);
      setEditingCampamento(null);
    } catch (err) {
      console.error("Error actualizando campamento:", err);
      alert("No se pudo actualizar el campamento. Verifica los datos.");
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">Cargando campamentos...</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Campamentos</h1>
              <p className="mt-1 text-sm text-gray-500">
                Administración de sedes y zonas de atención.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Nuevo campamento
          </button>
        </div>

        {/* Tabla */}
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">Listado de campamentos</h2>
          </div>

          {error ? (
            <div className="p-8 text-center text-sm text-red-700">{error}</div>
          ) : campamentos.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-gray-700">
                No hay campamentos registrados.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Nombre</th>
                    <th className="px-6 py-4 font-semibold">Sector</th>
                    <th className="px-6 py-4 font-semibold">ID</th>
                    <th className="px-6 py-4 text-right font-semibold">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {campamentos.map((camp) => (
                    <tr key={camp.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold text-gray-900">{camp.nombre}</td>
                      <td className="px-6 py-4 text-gray-700">{camp.sector || "No especificado"}</td>
                      <td className="px-6 py-4 text-xs text-gray-400 font-mono">{camp.id}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => openEditModal(camp)}
                          className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Modal de Creación */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Nuevo campamento</h2>
            
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Nombre *</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  placeholder="Ej: Campamento Norte"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Sector (Opcional)</label>
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  placeholder="Ej: Zona A"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isCreating ? "Guardando..." : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Edición */}
      {editingCampamento && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Editar campamento</h2>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Nombre *</label>
                <input
                  type="text"
                  value={editNombre}
                  onChange={(e) => setEditNombre(e.target.value)}
                  required
                  className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  placeholder="Ej: Campamento Norte"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">Sector (Opcional)</label>
                <input
                  type="text"
                  value={editSector}
                  onChange={(e) => setEditSector(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  placeholder="Ej: Zona A"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCampamento(null)}
                  className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isUpdating ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}