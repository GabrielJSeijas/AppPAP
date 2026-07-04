"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Controller, useForm, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Paciente, Semaforo } from "@/types/pacientes";
import {
  triajeNnaSchema,
  type TriajeNnaFormValues,
} from "@/lib/validations/triajeNna";
import { SemaforoBadge } from "@/components/pacientes/SemaforoBadge";

type NnaFormProps = {
  paciente: Paciente;
};

const frecuenciaNnaOptions = [
  { value: 0, label: "No" },
  { value: 1, label: "A veces" },
  { value: 2, label: "Muchas veces" },
];

function estimarSemaforo(values: TriajeNnaFormValues): {
  semaforo: Semaforo;
  muchasVeces: number;
} {
  const muchasVeces = [
    values.autorreporte.n1,
    values.autorreporte.n2,
    values.autorreporte.n3,
    values.autorreporte.n4,
    values.autorreporte.n5,
    values.autorreporte.n6,
  ].filter((value) => Number(value) === 2).length;

  const riesgoRojo =
    values.cuidador.c3 ||
    values.autorreporte.n7 ||
    values.menorNoAcompanado ||
    values.cuidadorEnRojo;

  if (riesgoRojo) {
    return { semaforo: "ROJO", muchasVeces };
  }

  const cambioConductual = values.cuidador.c1 || values.cuidador.c2;
  const traumaPositivo = muchasVeces >= 2;
  const tristezaOMiedoPersistente =
    Number(values.autorreporte.n5) === 2 ||
    Number(values.autorreporte.n6) === 2;

  if (cambioConductual || traumaPositivo || tristezaOMiedoPersistente) {
    return { semaforo: "AMARILLO", muchasVeces };
  }

  return { semaforo: "VERDE", muchasVeces };
}

export function NnaForm({ paciente }: NnaFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<TriajeNnaFormValues>({
    resolver: zodResolver(triajeNnaSchema),
    defaultValues: {
      cuidador: {
        c1: false,
        c2: false,
        c3: false,
      },
      autorreporte: {
        n1: 0,
        n2: 0,
        n3: 0,
        n4: 0,
        n5: 0,
        n6: 0,
        n7: false,
      },
      menorNoAcompanado: false,
      cuidadorEnRojo: false,
      derivadoA: "",
    },
  });

  const values = watch();
  const resumen = useMemo(() => estimarSemaforo(values), [values]);

  function onSubmit(values: TriajeNnaFormValues) {
    const payload = {
      tipo: "NNA",
      respuestas: {
        ...values,
        derivadoA: values.derivadoA?.trim() || "",
      },
    };

    console.log("Payload listo para POST /pacientes/:id/triajes:", payload);

    alert("Triaje NNA validado. Payload listo para enviar al backend.");
    router.push(`/pacientes/${paciente.id}`);
  }

  return (
    <form onSubmit={(event) => event.preventDefault()} className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <button
            type="button"
            onClick={() => router.push(`/pacientes/${paciente.id}`)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a ficha
          </button>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Cuestionario B — NNA
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Paciente: <span className="font-semibold">{paciente.nombre}</span> ·{" "}
            {paciente.edad} años · {paciente.categoria}
          </p>
        </div>

        <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:w-80">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Estimación visual
          </p>

          <div className="mt-3">
            <SemaforoBadge semaforo={resumen.semaforo} />
          </div>

          <div className="mt-4 space-y-2 text-sm text-gray-600">
            <p>Ítems en “Muchas veces”: {resumen.muchasVeces}/6</p>
          </div>

          <p className="mt-4 text-xs leading-5 text-gray-500">
            Esta estimación ayuda al psicólogo en pantalla. El backend calculará
            el resultado oficial.
          </p>
        </aside>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
        <div className="grid gap-2 sm:grid-cols-4">
          {[
            { number: 1, label: "Cuidador" },
            { number: 2, label: "Autorreporte" },
            { number: 3, label: "Riesgo" },
            { number: 4, label: "Cierre" },
          ].map((item) => (
            <button
              key={item.number}
              type="button"
              onClick={() => setStep(item.number)}
              className={[
                "rounded-xl px-4 py-3 text-sm font-semibold transition",
                step === item.number
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-50",
              ].join(" ")}
            >
              {item.number}. {item.label}
            </button>
          ))}
        </div>
      </div>

      {step === 1 && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Parte A — Observación del cuidador
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Registrar cambios observados desde el terremoto.
          </p>

          <div className="mt-6 space-y-3">
            <BooleanQuestion
              label="C1. ¿Has notado cambios importantes en tu niño/a? Sueño, pesadillas, apego excesivo, retrocesos, irritabilidad, dejar de jugar o comer."
              register={register("cuidador.c1")}
            />

            <BooleanQuestion
              label="C2. ¿Revive lo ocurrido en juegos, dibujos o preguntas repetidas, o evita hablar o lugares que se lo recuerdan?"
              register={register("cuidador.c2")}
            />

            <BooleanQuestion
              label="C3. ¿Ha dicho o hecho algo que te preocupe sobre no querer vivir, hacerse daño, o “irse con” un familiar fallecido?"
              register={register("cuidador.c3")}
              danger
            />
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Parte B — Autorreporte del NNA
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Responder con: No, A veces o Muchas veces.
          </p>

          <div className="mt-6 space-y-6">
            <ScaleQuestion
              label="N1. ¿Piensas en el terremoto aunque no quieras?"
              name="autorreporte.n1"
              control={control}
              options={frecuenciaNnaOptions}
            />

            <ScaleQuestion
              label="N2. ¿Tienes sueños malos o pesadillas sobre lo que pasó?"
              name="autorreporte.n2"
              control={control}
              options={frecuenciaNnaOptions}
            />

            <ScaleQuestion
              label="N3. ¿Tratas de no hablar de lo que pasó?"
              name="autorreporte.n3"
              control={control}
              options={frecuenciaNnaOptions}
            />

            <ScaleQuestion
              label="N4. ¿Evitas pensar en eso o las cosas que te lo recuerdan?"
              name="autorreporte.n4"
              control={control}
              options={frecuenciaNnaOptions}
            />

            <ScaleQuestion
              label="N5. ¿Te sientes triste, con ganas de llorar, o ya no disfrutas jugar o lo que te gustaba?"
              name="autorreporte.n5"
              control={control}
              options={frecuenciaNnaOptions}
            />

            <ScaleQuestion
              label="N6. ¿Sientes mucho miedo, nervios o el corazón acelerado, o te cuesta calmarte?"
              name="autorreporte.n6"
              control={control}
              options={frecuenciaNnaOptions}
            />
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
          <div className="flex gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-red-900">
                Riesgo y salvaguardas
              </h2>

              <p className="mt-1 text-sm leading-6 text-red-700">
                El ítem N7 debe abordarse solo con apoyo clínico inmediato
                disponible y protocolo de cuidador listo.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <BooleanQuestion
              label="N7. ¿Has sentido que ya no quieres seguir viviendo o has pensado en hacerte daño?"
              register={register("autorreporte.n7")}
              danger
            />

            <BooleanQuestion
              label="Menor no acompañado o separado de su cuidador."
              register={register("menorNoAcompanado")}
              danger
            />

            <BooleanQuestion
              label="Cuidador en ROJO."
              register={register("cuidadorEnRojo")}
              danger
            />
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Cierre del triaje NNA
          </h2>

          <div className="mt-6 space-y-7">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Derivado a
              </label>

              <input
                {...register("derivadoA")}
                type="text"
                placeholder="Ej: Seguimiento infantil priorizado, guía al cuidador, apoyo lúdico..."
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-700" />

                <div>
                  <p className="text-sm font-bold text-green-900">
                    Listo para guardar
                  </p>
                  <p className="mt-1 text-sm leading-6 text-green-800">
                    Al guardar, el frontend enviará el tipo de triaje y las
                    respuestas. El backend calculará scores y semáforo oficial.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={() => router.push(`/pacientes/${paciente.id}`)}
          className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          Cancelar
        </button>

        <div className="flex gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((current) => current - 1)}
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Anterior
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((current) => current + 1)}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Siguiente
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit(onSubmit, (errors) => {
                console.log("Errores al guardar triaje NNA:", errors);
                alert("Hay campos pendientes o inválidos. Revisa la consola.");
              })}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Guardar triaje
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

type BooleanQuestionProps = {
  label: string;
  register: ReturnType<typeof useForm<TriajeNnaFormValues>>["register"] extends (
    name: never
  ) => infer R
    ? R
    : never;
  danger?: boolean;
};

function BooleanQuestion({ label, register, danger = false }: BooleanQuestionProps) {
  return (
    <label
      className={[
        "flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition hover:bg-gray-50",
        danger ? "border-red-200" : "border-gray-200",
      ].join(" ")}
    >
      <input
        {...register}
        type="checkbox"
        className={[
          "mt-1 h-4 w-4 rounded focus:ring-2",
          danger
            ? "border-red-300 text-red-600 focus:ring-red-500"
            : "border-gray-300 text-blue-600 focus:ring-blue-500",
        ].join(" ")}
      />

      <span
        className={
          danger
            ? "text-sm font-medium text-red-900"
            : "text-sm font-medium text-gray-800"
        }
      >
        {label}
      </span>
    </label>
  );
}

type ScaleQuestionProps = {
  label: string;
  name:
    | "autorreporte.n1"
    | "autorreporte.n2"
    | "autorreporte.n3"
    | "autorreporte.n4"
    | "autorreporte.n5"
    | "autorreporte.n6";
  control: Control<TriajeNnaFormValues>;
  options: {
    value: number;
    label: string;
  }[];
};

function ScaleQuestion({
  label,
  name,
  control,
  options,
}: ScaleQuestionProps) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-800">{label}</p>

      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {options.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
              >
                <input
                  type="radio"
                  name={field.name}
                  value={option.value}
                  checked={Number(field.value) === option.value}
                  onChange={() => field.onChange(option.value)}
                  className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                />

                <span>{option.label}</span>
              </label>
            ))}
          </div>
        )}
      />
    </div>
  );
}