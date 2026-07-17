"use client";

import { useEffect, useState } from "react";
import { PsicologoForm } from "./PsicologoForm";
import {
  getPsicologoById,
  type PsicologoApi,
  type RolUsuario,
} from "@/services/psicologos";

type EditarPsicologoClientProps = {
  id: string;
};

type FormInitialValues = {
  nombre: string;
  email: string;
  titulo: string;
  numeroPsicologo: string;
  cedula: string;
  especializacion: string;
  comision: string;
  campamentoId: string; // <-- CAMBIADO: de 'comision' a 'campamentoId'
  role: RolUsuario;
};

function getNombre(raw: PsicologoApi) {
  return (
    raw.nombre ??
    raw.name ??
    raw.usuario?.nombre ??
    raw.usuario?.name ??
    raw.user?.nombre ??
    raw.user?.name ??
    raw.cuenta?.nombre ??
    raw.cuenta?.name ??
    ""
  );
}

function getEmail(raw: PsicologoApi) {
  return (
    raw.email ??
    raw.usuarioEmail ??
    raw.usuario?.email ??
    raw.user?.email ??
    raw.cuenta?.email ??
    ""
  );
}

function getRole(raw: PsicologoApi): RolUsuario {
  const rol =
    raw.rol ??
    raw.role ??
    raw.usuario?.rol ??
    raw.usuario?.role ??
    raw.user?.rol ??
    raw.user?.role ??
    raw.cuenta?.rol ??
    raw.cuenta?.role;

  const normalized = rol?.toUpperCase();

  if (normalized === "SUPERVISOR" || normalized === "ADMIN") {
    return normalized;
  }

  return "PSICOLOGO";
}

function toFormInitialValues(raw: PsicologoApi): FormInitialValues {
  return {
    nombre: getNombre(raw),
    email: getEmail(raw),
    titulo: raw.titulo ?? "",
    numeroPsicologo: raw.numeroPsicologo ?? "",
    cedula: raw.cedula ?? "",
    especializacion: raw.especializacion ?? "",
    comision: raw.comision ?? "",
    campamentoId: raw.campamentoId ?? "", // <-- CAMBIADO: de 'comision' a 'campamentoId'
    role: getRole(raw),
  };
}

export function EditarPsicologoClient({ id }: EditarPsicologoClientProps) {
  const [initialValues, setInitialValues] =
    useState<FormInitialValues | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadPsicologo() {
      try {
        const psicologo = await getPsicologoById(id);

        if (!isMounted) return;

        setInitialValues(toFormInitialValues(psicologo));
      } catch (error) {
        console.error("Error cargando psicólogo:", error);

        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "No se pudo cargar el psicólogo.";

        setError(message);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPsicologo();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-gray-500">
          Cargando datos del psicólogo...
        </p>
      </div>
    );
  }

  if (error || !initialValues) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-lg font-bold text-red-800">
          No se pudo cargar el psicólogo
        </h1>
        <p className="mt-2 text-sm text-red-700">
          {error || "Intenta nuevamente."}
        </p>
      </div>
    );
  }

  return (
    <PsicologoForm
      mode="edit"
      psicologoId={id}
      initialValues={initialValues}
    />
  );
}