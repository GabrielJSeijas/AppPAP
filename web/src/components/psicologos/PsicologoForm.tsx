"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import {
  createPsicologo,
  type CreatePsicologoRequest,
} from "@/services/psicologos";


const initialForm: CreatePsicologoRequest = {
  nombre: "",
  email: "",
  password: "",
  titulo: "",
  numeroPsicologo: "",
  cedula: "",
  especializacion: "",
  comision: "",
};

export function PsicologoForm() {
  const router = useRouter();

  const [form, setForm] = useState<CreatePsicologoRequest>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function updateField(
    field: keyof CreatePsicologoRequest,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

function buildPayload(): CreatePsicologoRequest {
  return {
    nombre: form.nombre.trim(),
    email: form.email.trim(),
    password: form.password.trim(),
    titulo: form.titulo.trim(),
    numeroPsicologo: form.numeroPsicologo.trim(),
    cedula: form.cedula.trim(),
    especializacion: form.especializacion.trim(),
    comision: form.comision.trim(),
  };
}

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    try {
      await createPsicologo(buildPayload());

      router.push("/admin/psicologos");
      router.refresh();
    } catch (error) {
      console.error("Error creando psicólogo:", error);

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo crear el psicólogo.";

      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/psicologos"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a psicólogos
        </Link>

        <div className="mt-4">
          <h1 className="text-3xl font-bold text-gray-900">
            Nuevo psicólogo
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Registra un nuevo usuario clínico o administrativo en App PAP.
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Nombre completo" required>
            <input
              type="text"
              value={form.nombre}
              onChange={(event) =>
                updateField("nombre", event.target.value)
              }
              className="form-input"
              placeholder="María Pérez"
              required
            />
          </FormField>

          <FormField label="Correo electrónico" required>
            <input
              type="email"
              value={form.email}
              onChange={(event) =>
                updateField("email", event.target.value)
              }
              className="form-input"
              placeholder="correo@apppap.org"
              required
            />
          </FormField>

          <FormField label="Contraseña" required>
            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                updateField("password", event.target.value)
              }
              className="form-input"
              placeholder="Mínimo recomendado: 8 caracteres"
              required
            />
          </FormField>

          <FormField label="Título profesional">
            <input
              type="text"
              value={form.titulo}
              onChange={(event) =>
                updateField("titulo", event.target.value)
              }
              className="form-input"
              placeholder="Psicóloga clínica"
            />
          </FormField>

          <FormField label="Número de psicólogo">
            <input
              type="text"
              value={form.numeroPsicologo}
              onChange={(event) =>
                updateField("numeroPsicologo", event.target.value)
              }
              className="form-input"
              placeholder="PSI-0001"
            />
          </FormField>

          <FormField label="Cédula">
            <input
              type="text"
              value={form.cedula}
              onChange={(event) =>
                updateField("cedula", event.target.value)
              }
              className="form-input"
              placeholder="V-12345678"
            />
          </FormField>

          <FormField label="Especialización">
            <input
              type="text"
              value={form.especializacion}
              onChange={(event) =>
                updateField("especializacion", event.target.value)
              }
              className="form-input"
              placeholder="Atención en crisis"
            />
          </FormField>

          <FormField label="Comisión / área">
            <input
              type="text"
              value={form.comision}
              onChange={(event) =>
                updateField("comision", event.target.value)
              }
              className="form-input"
              placeholder="Comisión de atención primaria"
            />
          </FormField>
        </div>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/admin/psicologos"
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            Cancelar
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? "Guardando..." : "Guardar psicólogo"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FormField({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-gray-700">
        {label}
        {required ? <span className="text-red-600"> *</span> : null}
      </span>

      <div className="mt-2">{children}</div>
    </label>
  );
}