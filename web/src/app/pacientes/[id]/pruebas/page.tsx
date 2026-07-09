"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  ImagePlus,
  Upload,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { getPacienteById, type PacienteApi } from "@/services/pacientes";
import {
  getPruebasByPacienteId,
  getPresignedUploadUrl,
  uploadFileToR2,
  confirmPrueba,
  getPruebaDownloadUrl,
  type PruebaApi,
} from "@/services/pruebas";

type PacienteView = {
  id: string;
  nombre: string;
  edad: number;
  categoria: string;
};

type PruebaView = {
  id: string;
  pacienteId: string;
  titulo: string;
  tipo: string;
  estado: string;
  fecha: string;
  evaluador: string;
  descripcion?: string;
  observaciones?: string;
  archivoNombre?: string;
  downloadUrl?: string;
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getEstadoClass(estado: string) {
  if (estado === "REVISADA") {
    return "bg-green-100 text-green-700";
  }

  if (estado === "EN_REVISION") {
    return "bg-yellow-100 text-yellow-700";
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

function getEvaluadorName(value: unknown) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  if (value && typeof value === "object") {
    const item = value as {
      nombre?: string;
      name?: string;
      email?: string;
    };

    return item.nombre ?? item.name ?? item.email ?? "No registrado";
  }

  return "No registrado";
}

function normalizePaciente(raw: PacienteApi): PacienteView {
  return {
    id: String(raw.id ?? ""),
    nombre: raw.nombre ?? raw.name ?? "Paciente sin nombre",
    edad: asNumber(raw.edad, 0),
    categoria: raw.categoria ?? "No registrada",
  };
}

function normalizePrueba(raw: PruebaApi, pacienteId: string): PruebaView | null {
  if (!raw.id) {
    return null;
  }

  return {
    id: String(raw.id),
    pacienteId: String(raw.pacienteId ?? pacienteId),
    titulo: raw.titulo ?? raw.nombre ?? "Prueba sin título",
    tipo: raw.tipo ?? "No especificado",
    estado: raw.estado ?? raw.status ?? "PENDIENTE",
    fecha:
      raw.fecha ??
      raw.createdAt ??
      raw.updatedAt ??
      new Date().toISOString(),
    evaluador: getEvaluadorName(
      raw.evaluador ?? raw.evaluadorNombre ?? raw.psicologo
    ),
    descripcion: raw.descripcion,
    observaciones: raw.observaciones,
    archivoNombre:
      raw.archivoNombre ??
      raw.filename ??
      raw.fileName,
    downloadUrl: raw.downloadUrl ?? raw.url,
  };
}

export default function PruebasPacientePage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [paciente, setPaciente] = useState<PacienteView | null>(null);
  const [pruebas, setPruebas] = useState<PruebaView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPruebas() {
      if (!id) {
        setIsLoading(false);
        return;
      }

      setError("");

      try {
        const [pacienteApi, pruebasApi] = await Promise.all([
          getPacienteById(id),
          getPruebasByPacienteId(id),
        ]);

        if (!isMounted) return;

        const pruebasNormalizadas = pruebasApi
          .map((prueba) => normalizePrueba(prueba, id))
          .filter((prueba): prueba is PruebaView => Boolean(prueba))
          .sort(
            (a, b) =>
              new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
          );

        setPaciente(normalizePaciente(pacienteApi));
        setPruebas(pruebasNormalizadas);
      } catch (error) {
        console.error("Error cargando pruebas del paciente:", error);

        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las pruebas del paciente.";

        setError(message);
        setPaciente(null);
        setPruebas([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPruebas();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const enRevision = pruebas.filter(
    (item) => item.estado === "EN_REVISION"
  ).length;

  const revisadas = pruebas.filter(
    (item) => item.estado === "REVISADA"
  ).length;

  if (isLoading) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando pruebas del paciente...
          </p>
        </div>
      </AppShell>
    );
  }

  if (error || !paciente) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-lg font-bold text-red-800">
            No se pudieron cargar las pruebas
          </h1>
          <p className="mt-2 text-sm text-red-700">
            {error || "No se encontró el paciente seleccionado."}
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Link
            href={`/pacientes/${paciente.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a ficha del paciente
          </Link>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Pruebas del paciente
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Paciente:{" "}
                <span className="font-semibold text-gray-700">
                  {paciente.nombre}
                </span>{" "}
                · {paciente.edad} años · {paciente.categoria}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Upload className="h-4 w-4" />
              Registrar prueba
            </button>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Total de pruebas
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {pruebas.length}
            </p>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-5">
            <p className="text-sm font-semibold text-yellow-700">
              En revisión
            </p>
            <p className="mt-2 text-3xl font-bold text-yellow-900">
              {enRevision}
            </p>
          </div>

          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
            <p className="text-sm font-semibold text-green-700">
              Revisadas
            </p>
            <p className="mt-2 text-3xl font-bold text-green-900">
              {revisadas}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Historial de pruebas
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Pruebas proyectivas, relatos o archivos asociados al paciente.
            </p>
          </div>

          {pruebas.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-gray-500">
                <ImagePlus className="h-7 w-7" />
              </div>

              <p className="mt-4 text-sm font-semibold text-gray-700">
                Este paciente todavía no tiene pruebas registradas.
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Usa el botón "Registrar prueba" para subir archivos.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {pruebas.map((prueba) => (
                <PruebaItem key={prueba.id} prueba={prueba} />
              ))}
            </div>
          )}
        </section>
      </div>

      {showUploadModal && paciente && (
        <UploadModal
          pacienteId={paciente.id}
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false);
            // Recargar pruebas
            window.location.reload();
          }}
        />
      )}
    </AppShell>
  );
}

function PruebaItem({ prueba }: { prueba: PruebaView }) {
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [loadingDownload, setLoadingDownload] = useState(false);

  const handleDownload = async () => {
    if (downloadUrl) {
      window.open(downloadUrl, "_blank");
      return;
    }

    setLoadingDownload(true);
    try {
      const url = await getPruebaDownloadUrl(prueba.id);
      setDownloadUrl(url);
      window.open(url, "_blank");
    } catch (error) {
      console.error("Error obteniendo URL de descarga:", error);
      alert("Error al obtener el archivo");
    } finally {
      setLoadingDownload(false);
    }
  };

  return (
    <article className="flex flex-col gap-4 px-6 py-5 transition hover:bg-gray-50 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <FileText className="h-5 w-5" />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-gray-900">
              {prueba.titulo}
            </h3>

            <span
              className={[
                "rounded-full px-2.5 py-1 text-xs font-bold",
                getEstadoClass(prueba.estado),
              ].join(" ")}
            >
              {prueba.estado}
            </span>

            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              {prueba.tipo}
            </span>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            {formatDate(prueba.fecha)} · {prueba.evaluador}
          </p>

          {prueba.descripcion ? (
            <p className="mt-2 text-sm leading-6 text-gray-700">
              {prueba.descripcion}
            </p>
          ) : null}

          {prueba.archivoNombre ? (
            <p className="mt-2 text-sm font-medium text-gray-600">
              Archivo: {prueba.archivoNombre}
            </p>
          ) : null}

          {prueba.observaciones ? (
            <p className="mt-3 rounded-xl bg-gray-50 px-4 py-3 text-sm leading-6 text-gray-700">
              {prueba.observaciones}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex gap-3 lg:justify-end">
        <button
          type="button"
          onClick={handleDownload}
          disabled={loadingDownload}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          {loadingDownload ? "Cargando..." : "Ver archivo"}
        </button>

        <button
          type="button"
          disabled
          className="rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-400"
        >
          Revisar
        </button>
      </div>
    </article>
  );
}

function UploadModal({
  pacienteId,
  onClose,
  onSuccess,
}: {
  pacienteId: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState("PRUEBA_PROYECTIVA");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      setError("Selecciona un archivo");
      return;
    }

    if (!titulo.trim()) {
      setError("Ingresa un título");
      return;
    }

    setUploading(true);
    setError("");

    try {
      // 1. Obtener URL de subida presigned
      const { uploadUrl, storageKey } = await getPresignedUploadUrl(
        pacienteId,
        file.name,
        file.type
      );

      // 2. Subir archivo a R2
      await uploadFileToR2(uploadUrl, file);

      // 3. Confirmar prueba en backend
      await confirmPrueba(pacienteId, {
        titulo: titulo.trim(),
        tipo,
        storageKey,
        mimeType: file.type,
        sizeBytes: file.size,
      });

      onSuccess();
    } catch (err) {
      console.error("Error subiendo archivo:", err);
      setError(
        err instanceof Error ? err.message : "Error al subir el archivo"
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Registrar prueba
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-gray-100"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-700">
              Título
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              placeholder="Ej: Test de Rorschach"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">
              Tipo
            </label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              <option value="PRUEBA_PROYECTIVA">Prueba Proyectiva</option>
              <option value="TEST_PSIROMETRICO">Test Psicométrico</option>
              <option value="ENTREVISTA">Entrevista</option>
              <option value="OBSERVACION">Observación</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">
              Archivo
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              required
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
            {file && (
              <p className="mt-1 text-xs text-gray-500">
                {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {uploading ? "Subiendo..." : "Subir"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}