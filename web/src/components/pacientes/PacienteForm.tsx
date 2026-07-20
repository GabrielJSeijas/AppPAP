"use client";
import { createPaciente, updatePaciente } from "@/services/pacientes";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sugerirCategoriaPorEdad } from "@/lib/constants";
import { useCatalogos } from "@/hooks/useCatalogos";
import {
  pacienteSchema,
  type PacienteFormValues,
} from "@/lib/validations/paciente";

type PacienteFormProps = {
  mode?: "create" | "edit";
  pacienteId?: string;
  initialValues?: Partial<PacienteFormValues>;
};

export function PacienteForm({ mode = "create", pacienteId, initialValues }: PacienteFormProps) {
  const router = useRouter();
  const { sexo: SEXO_OPTIONS, categoria: CATEGORIA_OPTIONS, status: STATUS_OPTIONS, sintomas: SINTOMAS_OPTIONS } = useCatalogos();
  const [categoriaEditadaManual, setCategoriaEditadaManual] = useState(false);
  const [saveError, setSaveError] = useState("");
  const isEditMode = mode === "edit";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PacienteFormValues>({
    resolver: zodResolver(pacienteSchema),
    defaultValues: {
      nombre: initialValues?.nombre || "",
      edad: initialValues?.edad || (undefined as unknown as number),
      sexo: initialValues?.sexo || undefined,
      sectorVivienda: initialValues?.sectorVivienda || "",
      categoria: initialValues?.categoria || "ADULTO",
      motivoConsulta: initialValues?.motivoConsulta || "",
      status: initialValues?.status || "PAP",
      necesidades: initialValues?.necesidades || "",
      sintomas: initialValues?.sintomas || [],
      riesgoSuicida: initialValues?.riesgoSuicida || false,
    },
  });

  // react-hook-form's watch() is known-incompatible with React Compiler's
  // memoization analysis; the compiler already skips optimizing this
  // component as a safe fallback, this just silences the warning about it.
  // eslint-disable-next-line react-hooks/incompatible-library
  const edad = watch("edad");

  useEffect(() => {
    if (
      typeof edad === "number" &&
      !Number.isNaN(edad) &&
      !categoriaEditadaManual
    ) {
      setValue("categoria", sugerirCategoriaPorEdad(edad), {
        shouldValidate: true,
      });
    }
  }, [edad, categoriaEditadaManual, setValue]);

  async function onSubmit(values: PacienteFormValues) {
    setSaveError("");

    try {
      const payload = {
        nombre: values.nombre.trim(),
        edad: Number(values.edad),
        sexo: values.sexo,
        sectorVivienda: values.sectorVivienda.trim(),
        categoria: values.categoria,
        motivoConsulta: values.motivoConsulta.trim(),
        status: values.status,
        necesidades: values.necesidades?.trim() || undefined,
        sintomas: values.sintomas ?? [],
        riesgoSuicida: Boolean(values.riesgoSuicida),
      };

      if (isEditMode && pacienteId) {
        await updatePaciente(pacienteId, payload);
        router.push(`/pacientes/${pacienteId}`);
      } else {
        const paciente = await createPaciente(payload);
        router.push(`/pacientes/${paciente.id ?? ""}` || "/pacientes");
      }
      
      router.refresh();
    } catch (error) {
      console.error("Error guardando paciente:", error);

      const message =
        error instanceof Error
          ? error.message
          : `No se pudo ${isEditMode ? "actualizar" : "crear"} el paciente.`;

      setSaveError(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {saveError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {saveError}
        </div>
      ) : null}

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditMode ? "Editar historia del caso" : "Historia del caso"}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {isEditMode
              ? "Actualiza los datos del paciente."
              : "Registra los datos básicos del paciente/refugiado. Esta información se llena una sola vez."}
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-gray-700">
              Nombre
            </label>
            <input
              {...register("nombre")}
              type="text"
              placeholder="Nombre del paciente"
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
            {errors.nombre && (
              <p className="mt-1 text-xs text-red-600">
                {errors.nombre.message}
              </p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">
              Edad
            </label>
            <input
              {...register("edad", { valueAsNumber: true })}
              type="number"
              min={0}
              max={120}
              placeholder="Edad"
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
            {errors.edad && (
              <p className="mt-1 text-xs text-red-600">
                {errors.edad.message}
              </p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">
              Sexo
            </label>
            <select
              {...register("sexo")}
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              <option value="">Seleccionar</option>
              {SEXO_OPTIONS.map((sexo) => (
                <option key={sexo} value={sexo}>
                  {sexo}
                </option>
              ))}
            </select>
            {errors.sexo && (
              <p className="mt-1 text-xs text-red-600">
                {errors.sexo.message}
              </p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">
              Sector / refugio / ubicación
            </label>
            <input
              {...register("sectorVivienda")}
              type="text"
              placeholder="Ej: Refugio San José, Zona 3"
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
            {errors.sectorVivienda && (
              <p className="mt-1 text-xs text-red-600">
                {errors.sectorVivienda.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <label className="text-sm font-semibold text-gray-700">
                Categoría
              </label>

              <button
                type="button"
                onClick={() => {
                  if (typeof edad === "number" && !Number.isNaN(edad)) {
                    setCategoriaEditadaManual(false);
                    setValue("categoria", sugerirCategoriaPorEdad(edad), {
                      shouldValidate: true,
                    });
                  }
                }}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Sugerir por edad
              </button>
            </div>

            <select
              {...register("categoria")}
              onChange={(event) => {
                setCategoriaEditadaManual(true);
                setValue(
                  "categoria",
                  event.target.value as PacienteFormValues["categoria"],
                  { shouldValidate: true }
                );
              }}
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              {CATEGORIA_OPTIONS.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>

            <p className="mt-1 text-xs text-gray-500">
              Se autosugiere por edad, pero puede cambiarse manualmente.
            </p>

            {errors.categoria && (
              <p className="mt-1 text-xs text-red-600">
                {errors.categoria.message}
              </p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">
              Status
            </label>
            <select
              {...register("status")}
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.status && (
              <p className="mt-1 text-xs text-red-600">
                {errors.status.message}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-semibold text-gray-700">
              Motivo de consulta
            </label>
            <textarea
              {...register("motivoConsulta")}
              rows={3}
              placeholder="Describe brevemente el motivo de consulta"
              className="mt-2 w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
            {errors.motivoConsulta && (
              <p className="mt-1 text-xs text-red-600">
                {errors.motivoConsulta.message}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-semibold text-gray-700">
              Necesidades observadas
            </label>
            <textarea
              {...register("necesidades")}
              rows={3}
              placeholder="Opcional: necesidades básicas, derivación, apoyo práctico, etc."
              className="mt-2 w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Síntomas y riesgo inicial
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Esta sección no reemplaza el triaje. Solo registra observaciones
            iniciales de la historia del caso.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label className="text-sm font-semibold text-gray-700">
              Síntomas observados
            </label>

            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SINTOMAS_OPTIONS.map((sintoma) => (
                <label
                  key={sintoma}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                >
                  <input
                    {...register("sintomas")}
                    type="checkbox"
                    value={sintoma}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  {sintoma}
                </label>
              ))}
            </div>

            {errors.sintomas && (
              <p className="mt-2 text-xs text-red-600">
                {errors.sintomas.message}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                {...register("riesgoSuicida")}
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-red-300 text-red-600 focus:ring-red-500"
              />

              <div>
                <p className="text-sm font-semibold text-red-800">
                  Riesgo suicida observado o referido
                </p>
                <p className="mt-1 text-xs leading-5 text-red-700">
                  Si se marca esta opción, el caso debe ser tratado con
                  prioridad y evaluado mediante el cuestionario de triaje
                  correspondiente.
                </p>
              </div>
            </label>
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push(isEditMode ? `/pacientes/${pacienteId}` : "/pacientes")}
          className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Guardando..." : isEditMode ? "Actualizar paciente" : "Guardar paciente"}
        </button>
      </div>
    </form>
  );
}