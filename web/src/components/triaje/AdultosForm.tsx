"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Controller, useForm, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Paciente, Semaforo } from "@/types/pacientes";
import {
  triajeAdultosSchema,
  type TriajeAdultosFormValues,
} from "@/lib/validations/triajeAdultos";
import { SemaforoBadge } from "@/components/pacientes/SemaforoBadge";

type AdultosFormProps = {
  paciente: Paciente;
};

const frecuenciaOptions = [
  { value: 0, label: "Nunca" },
  { value: 1, label: "Varios días" },
  { value: 2, label: "Más de la mitad de los días" },
  { value: 3, label: "Casi todos los días" },
];

const funcionamientoOptions = [
  { value: 0, label: "Nada" },
  { value: 1, label: "Un poco" },
  { value: 2, label: "Bastante" },
  { value: 3, label: "Muchísimo" },
];

function estimarSemaforo(values: TriajeAdultosFormValues): {
  semaforo: Semaforo;
  depresion: number;
  ansiedad: number;
  trauma: number;
} {
  const depresion =
    Number(values.animoAnsiedad.i1) + Number(values.animoAnsiedad.i2);

  const ansiedad =
    Number(values.animoAnsiedad.i3) + Number(values.animoAnsiedad.i4);

  const trauma = [
    values.trauma.i5,
    values.trauma.i6,
    values.trauma.i7,
  ].filter(Boolean).length;

  const riesgoActivo =
    values.riesgoSuicida.i9 ||
    values.riesgoSuicida.plan ||
    values.riesgoSuicida.intencion ||
    values.riesgoSuicida.preparacion;

  const malestarSevero =
    depresion >= 5 || ansiedad >= 5 || trauma === 3;

  const interferenciaGrave = Number(values.funcionamiento.i10) === 3;

  if (riesgoActivo || (malestarSevero && interferenciaGrave)) {
    return { semaforo: "ROJO", depresion, ansiedad, trauma };
  }

  const dominioPositivo =
    depresion >= 3 || ansiedad >= 3 || trauma >= 2;

  const ideacionPasiva =
    values.riesgoSuicida.i8 && !values.riesgoSuicida.i9;

  const interferenciaModerada = Number(values.funcionamiento.i10) >= 2;

  if (
    ideacionPasiva ||
    dominioPositivo ||
    interferenciaModerada ||
    Number(values.termometro) >= 5
  ) {
    return { semaforo: "AMARILLO", depresion, ansiedad, trauma };
  }

  return { semaforo: "VERDE", depresion, ansiedad, trauma };
}

export function AdultosForm({ paciente }: AdultosFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting, errors },
  } = useForm<TriajeAdultosFormValues>({
    resolver: zodResolver(triajeAdultosSchema),
    defaultValues: {
      chequeoSeguridad: {
        lugarSeguro: false,
        heridoOTratamiento: false,
        familiaresFallecidos: false,
        personasACargo: false,
      },
      animoAnsiedad: {
        i1: 0,
        i2: 0,
        i3: 0,
        i4: 0,
      },
      trauma: {
        i5: false,
        i6: false,
        i7: false,
      },
      riesgoSuicida: {
        i8: false,
        i9: false,
        plan: false,
        intencion: false,
        preparacion: false,
      },
      funcionamiento: {
        i10: 0,
      },
      termometro: 0,
      derivadoA: "",
    },
  });

  const values = watch();
  const i9 = watch("riesgoSuicida.i9");
  useEffect(() => {
    setValue("animoAnsiedad.i1", Number(values.animoAnsiedad.i1 ?? 0));
    setValue("animoAnsiedad.i2", Number(values.animoAnsiedad.i2 ?? 0));
    setValue("animoAnsiedad.i3", Number(values.animoAnsiedad.i3 ?? 0));
    setValue("animoAnsiedad.i4", Number(values.animoAnsiedad.i4 ?? 0));
    setValue("funcionamiento.i10", Number(values.funcionamiento.i10 ?? 0));
    setValue("termometro", Number(values.termometro ?? 0));
  }, []);

  const resumen = useMemo(() => estimarSemaforo(values), [values]);

  function handleI9Change(checked: boolean) {
    setValue("riesgoSuicida.i9", checked, { shouldValidate: true });

    if (!checked) {
      setValue("riesgoSuicida.plan", false);
      setValue("riesgoSuicida.intencion", false);
      setValue("riesgoSuicida.preparacion", false);
    }
  }

  function onSubmit(values: TriajeAdultosFormValues) {
    const payload = {
      tipo: "ADULTOS",
      respuestas: {
        ...values,
        derivadoA: values.derivadoA?.trim() || "",
      },
    };

    console.log("Payload listo para POST /pacientes/:id/triajes:", payload);

    alert("Triaje adulto validado. Payload listo para enviar al backend.");
    router.push(`/pacientes/${paciente.id}`);
  }

  return (
      <form
        onSubmit={(event) => event.preventDefault()}
        className="space-y-6"
      >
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
            Cuestionario A — Adultos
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
            <p>Depresión: {resumen.depresion}/6</p>
            <p>Ansiedad: {resumen.ansiedad}/6</p>
            <p>Trauma: {resumen.trauma}/3</p>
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
            { number: 1, label: "Seguridad" },
            { number: 2, label: "Síntomas" },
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
            Chequeo de seguridad y necesidades básicas
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Estos ítems no puntúan, pero un “Sí” activa apoyo práctico.
          </p>

          <div className="mt-6 space-y-3">
            <BooleanQuestion
              label="¿Tienes ahora mismo un lugar seguro donde dormir?"
              register={register("chequeoSeguridad.lugarSeguro")}
            />

            <BooleanQuestion
              label="¿Resultaste herido/a, o se te interrumpió algún tratamiento o medicina?"
              register={register("chequeoSeguridad.heridoOTratamiento")}
            />

            <BooleanQuestion
              label="¿Hay familiares tuyos fallecidos, desaparecidos o de quienes no sabes nada?"
              register={register("chequeoSeguridad.familiaresFallecidos")}
            />

            <BooleanQuestion
              label="¿Tienes a tu cargo niños, personas mayores o con discapacidad?"
              register={register("chequeoSeguridad.personasACargo")}
            />
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Ánimo y ansiedad
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Frecuencia durante las últimas 2 semanas.
            </p>

            <div className="mt-6 space-y-6">
              <ScaleQuestion
                label="1. Poco interés o placer en hacer las cosas."
                name="animoAnsiedad.i1"
                control={control}
                options={frecuenciaOptions}
              />

              <ScaleQuestion
                label="2. Sentirte con el ánimo bajo, deprimido/a o sin esperanza."
                name="animoAnsiedad.i2"
                control={control}
                options={frecuenciaOptions}
              />

              <ScaleQuestion
                label="3. Sentirte nervioso/a, ansioso/a o con los nervios de punta."
                name="animoAnsiedad.i3"
                control={control}
                options={frecuenciaOptions}
              />

              <ScaleQuestion
                label="4. No poder dejar de preocuparte o no poder controlar la preocupación."
                name="animoAnsiedad.i4"
                control={control}
                options={frecuenciaOptions}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Reacción al trauma del terremoto
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Respuestas del último mes.
            </p>

            <div className="mt-6 space-y-3">
              <BooleanQuestion
                label="5. ¿Has tenido pesadillas sobre lo que pasó, o has pensado en ello sin querer?"
                register={register("trauma.i5")}
              />

              <BooleanQuestion
                label="6. ¿Has evitado con esfuerzo pensar en eso, o lugares/personas/situaciones que te lo recuerdan?"
                register={register("trauma.i6")}
              />

              <BooleanQuestion
                label="7. ¿Te has sentido en alerta constante, sobresaltado/a o en guardia?"
                register={register("trauma.i7")}
              />
            </div>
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
                Riesgo suicida
              </h2>

              <p className="mt-1 text-sm leading-6 text-red-700">
                Administrar cara a cara y solo por personal capaz de responder.
                Si hay riesgo, no dejar sola a la persona y activar el protocolo
                de crisis.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <BooleanQuestion
              label="8. ¿Has deseado estar muerto/a, o poder dormirte y no despertar?"
              register={register("riesgoSuicida.i8")}
              danger
            />

            <div className="rounded-2xl border border-red-200 bg-white p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={i9}
                  onChange={(event) => handleI9Change(event.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-red-300 text-red-600 focus:ring-red-500"
                />

                <span>
                  <span className="block text-sm font-semibold text-red-900">
                    9. ¿Has tenido pensamientos de quitarte la vida?
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-red-700">
                    Si responde “Sí”, se deben mostrar las preguntas de rama.
                  </span>
                </span>
              </label>
            </div>

            {i9 && (
              <div className="space-y-3 rounded-2xl border border-red-300 bg-white p-4">
                <p className="text-sm font-bold text-red-900">
                  Preguntas de rama
                </p>

                <BooleanQuestion
                  label="¿Has pensado cómo lo harías?"
                  register={register("riesgoSuicida.plan")}
                  danger
                />

                <BooleanQuestion
                  label="¿Has tenido la intención de hacerlo?"
                  register={register("riesgoSuicida.intencion")}
                  danger
                />

                <BooleanQuestion
                  label="¿Has empezado a preparar o hecho algo para acabar con tu vida en el último tiempo?"
                  register={register("riesgoSuicida.preparacion")}
                  danger
                />
              </div>
            )}
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Funcionamiento y cierre
          </h2>

          <div className="mt-6 space-y-7">
            <ScaleQuestion
              label="10. ¿Cuánto estas dificultades te han impedido trabajar, ocuparte de tu casa o relacionarte con los demás?"
              name="funcionamiento.i10"
              control={control}
              options={funcionamientoOptions}
            />

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Termómetro de malestar: {values.termometro}/10
              </label>

              <input
                {...register("termometro", {
                  setValueAs: (value) => Number(value)
                })}
                type="range"
                min={0}
                max={10}
                step={1}
                className="mt-3 w-full"
              />

              <div className="mt-2 flex justify-between text-xs text-gray-400">
                <span>0</span>
                <span>5</span>
                <span>10</span>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Derivado a
              </label>

              <input
                {...register("derivadoA")}
                type="text"
                placeholder="Ej: Psicoterapia breve, evaluación inmediata, PAP universal..."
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
              type="submit"
              disabled={isSubmitting}
              onClick={handleSubmit(onSubmit, (errors) => {
                console.log("Error al guardar el triaje:", errors);
                alert("Campos pendientes o invalidos. Revisa la consola.");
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
  register: ReturnType<typeof useForm<TriajeAdultosFormValues>>["register"] extends (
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

      <span className={danger ? "text-sm font-medium text-red-900" : "text-sm font-medium text-gray-800"}>
        {label}
      </span>
    </label>
  );
}

type ScaleQuestionProps = {
  label: string;
  name:
    | "animoAnsiedad.i1"
    | "animoAnsiedad.i2"
    | "animoAnsiedad.i3"
    | "animoAnsiedad.i4"
    | "funcionamiento.i10";
  control: Control<TriajeAdultosFormValues>;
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
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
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

                <span>
                  <span className="font-semibold">{option.value}</span>{" "}
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        )}
      />
    </div>
  );
}