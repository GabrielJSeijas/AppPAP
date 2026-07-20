"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import {
  createPsicologo,
  updatePsicologo,
  changePsicologoRole,
  type CreatePsicologoRequest,
  type UpdatePsicologoRequest,
  type RolUsuario,
} from "@/services/psicologos";
import { getCampamentos } from "@/services/campamentos";
import { getCurrentUserRole } from "@/services/permissions";

type Campamento = {
  id: string;
  nombre: string;
};

const ROLES: Array<{ value: RolUsuario; label: string }> = [
  { value: "PSICOLOGO", label: "Psicólogo" },
  { value: "SUPERVISOR", label: "Supervisor" },
  { value: "ADMIN", label: "Administrador" },
];

type PsicologoFormValues = {
  nombre: string;
  email: string;
  password: string;
  titulo: string;
  numeroPsicologo: string;
  cedula: string;
  especializacion: string;
  comision: string;
  campamentoId: string; // <-- CAMBIADO
  role: RolUsuario;
};

type PsicologoFormProps = {
  mode?: "create" | "edit";
  psicologoId?: string;
  initialValues?: Partial<PsicologoFormValues>;
};

const emptyForm: PsicologoFormValues = {
  nombre: "",
  email: "",
  password: "",
  titulo: "",
  numeroPsicologo: "",
  cedula: "",
  especializacion: "",
  comision: "",
  campamentoId: "",
  role: "PSICOLOGO",
};

function normalizeInitialValues(
  values?: Partial<PsicologoFormValues>
): PsicologoFormValues {
  return {
    ...emptyForm,
    ...values,
    password: "",
  };
}

export function PsicologoForm({
  mode = "create",
  psicologoId,
  initialValues,
}: PsicologoFormProps) {
  const router = useRouter();

  const [form, setForm] = useState<PsicologoFormValues>(() =>
    normalizeInitialValues(initialValues)
  );

  const [baseline, setBaseline] = useState<PsicologoFormValues>(() =>
    normalizeInitialValues(initialValues)
  );

  const [campamentos, setCampamentos] = useState<Campamento[]>([]);
  const [loadingCamps, setLoadingCamps] = useState(true);
  const [isSupervisor, setIsSupervisor] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEditMode = mode === "edit";

  useEffect(() => {
    const normalized = normalizeInitialValues(initialValues);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm(normalized);
    setBaseline(normalized);
    setIsSupervisor(getCurrentUserRole() === "SUPERVISOR");

    async function fetchCampamentos() {
      try {
        const lista = await getCampamentos();
        setCampamentos(lista);
      } catch (err) {
        console.error("Error cargando campamentos:", err);
      } finally {
        setLoadingCamps(false);
      }
    }

    fetchCampamentos();
  }, [initialValues]);

  function updateField(
    field: keyof Omit<PsicologoFormValues, "role">,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateRole(value: RolUsuario) {
    setForm((current) => ({
      ...current,
      role: value,
    }));
  }

  function buildCreatePayload(): CreatePsicologoRequest {
    return {
      nombre: form.nombre.trim(),
      email: form.email.trim(),
      password: form.password.trim(),
      titulo: form.titulo.trim(),
      numeroPsicologo: form.numeroPsicologo.trim(),
      cedula: form.cedula.trim(),
      especializacion: form.especializacion.trim(),
      comision: form.comision.trim(),
      campamentoId: form.campamentoId, // <-- CAMBIADO
      role: form.role,
    } as unknown as CreatePsicologoRequest;
  }

  function buildUpdatePayload(): UpdatePsicologoRequest {
    const payload: UpdatePsicologoRequest = {};

    const fields: Array<keyof Omit<PsicologoFormValues, "password" | "role">> = [
      "nombre",
      "email",
      "titulo",
      "numeroPsicologo",
      "cedula",
      "especializacion",
      "comision",
      "campamentoId", // <-- CAMBIADO
    ];

    fields.forEach((field) => {
      const currentValue = form[field].trim();
      const previousValue = baseline[field].trim();

      if (currentValue !== previousValue) {
        payload[field] = currentValue;
      }
    });

    if (form.password.trim().length > 0) {
      payload.password = form.password.trim();
    }

    return payload;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    try {
      if (isEditMode) {
        if (!psicologoId) {
          throw new Error("No se encontró el ID del psicólogo.");
        }

        const payload = buildUpdatePayload();

        if (Object.keys(payload).length > 0) {
          await updatePsicologo(psicologoId, payload);
        }

        if (form.role !== baseline.role) {
          await changePsicologoRole(psicologoId, form.role);
        }
      } else {
        await createPsicologo(buildCreatePayload());
      }

      router.push("/admin/psicologos");
      router.refresh();
    } catch (error) {
      console.error("Error guardando psicólogo:", error);

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo guardar el psicólogo.";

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
            {isEditMode ? "Editar psicólogo" : "Nuevo psicólogo"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isEditMode
              ? "Actualiza los datos del usuario clínico seleccionado."
              : "Registra un nuevo usuario clínico en App PAP."}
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
              onChange={(event) => updateField("nombre", event.target.value)}
              className="form-input"
              placeholder="María Pérez"
              required
            />
          </FormField>

          <FormField label="Correo electrónico" required>
            <input
              type="email"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              disabled={isEditMode && isSupervisor}
              className="form-input disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              placeholder="correo@apppap.org"
              required
            />
            {isEditMode && isSupervisor ? (
              <p className="mt-1 text-xs text-gray-500">
                Solo un administrador puede corregir el correo.
              </p>
            ) : null}
          </FormField>

          <FormField
            label={isEditMode ? "Nueva contraseña" : "Contraseña"}
            required={!isEditMode}
          >
            <input
              type="password"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              className="form-input"
              placeholder={
                isEditMode
                  ? "Déjala vacía para no cambiarla"
                  : "Mínimo recomendado: 8 caracteres"
              }
              required={!isEditMode}
            />
          </FormField>

          <FormField label="Rol" required>
            <select
              value={form.role}
              onChange={(event) =>
                updateRole(event.target.value as RolUsuario)
              }
              disabled={isSupervisor}
              className="form-input disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            >
              {ROLES.map((rol) => (
                <option key={rol.value} value={rol.value}>
                  {rol.label}
                </option>
              ))}
            </select>
            {isSupervisor ? (
              <p className="mt-1 text-xs text-gray-500">
                Como supervisor, solo podés crear/editar psicólogos.
              </p>
            ) : null}
          </FormField>

          <FormField label="Título profesional" required>
            <input
              type="text"
              value={form.titulo}
              onChange={(event) => updateField("titulo", event.target.value)}
              className="form-input"
              placeholder="Psicóloga clínica"
              required
            />
          </FormField>

          <FormField label="Número de psicólogo" required>
            <input
              type="text"
              value={form.numeroPsicologo}
              onChange={(event) =>
                updateField("numeroPsicologo", event.target.value)
              }
              disabled={isEditMode && isSupervisor}
              className="form-input disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              placeholder="PSI-0001"
              required
            />
          </FormField>

          <FormField label="Cédula" required>
            <input
              type="text"
              value={form.cedula}
              onChange={(event) => updateField("cedula", event.target.value)}
              disabled={isEditMode && isSupervisor}
              className="form-input disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              placeholder="V-12345678"
              required
            />
          </FormField>

          <FormField label="Especialización" required>
            <input
              type="text"
              value={form.especializacion}
              onChange={(event) =>
                updateField("especializacion", event.target.value)
              }
              className="form-input"
              placeholder="Atención en crisis"
              required
            />
          </FormField>

          <FormField label="Comisión / área" required>
            <input
              type="text"
              value={form.comision}
              onChange={(event) => updateField("comision", event.target.value)}
              className="form-input"
              placeholder="Área de salud mental"
              required
            />
          </FormField>

          <FormField label="Campamento asignado" required>
            {loadingCamps ? (
              <div className="form-input bg-gray-100 animate-pulse flex items-center text-gray-500">
                Cargando campamentos...
              </div>
            ) : (
              <select
                value={form.campamentoId}
                onChange={(event) => updateField("campamentoId", event.target.value)}
                disabled={isSupervisor}
                className="form-input disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                required
              >
                <option value="">Selecciona un campamento</option>
                {campamentos.map((camp) => (
                  <option key={camp.id} value={camp.id}>
                    {camp.nombre}
                  </option>
                ))}
              </select>
            )}
            {isSupervisor ? (
              <p className="mt-1 text-xs text-gray-500">
                Solo podés crear/editar psicólogos de tu propio campamento.
              </p>
            ) : null}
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
            disabled={isSubmitting || loadingCamps}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? "Guardando..." : "Guardar cambios"}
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