import { z } from "zod";

const escala03 = z.number().min(0).max(3);
const escala010 = z.number().min(0).max(10);

export const triajeAdultosSchema = z.object({
  chequeoSeguridad: z.object({
    lugarSeguro: z.boolean(),
    heridoOTratamiento: z.boolean(),
    familiaresFallecidos: z.boolean(),
    personasACargo: z.boolean(),
  }),

  animoAnsiedad: z.object({
    i1: escala03,
    i2: escala03,
    i3: escala03,
    i4: escala03,
  }),

  trauma: z.object({
    i5: z.boolean(),
    i6: z.boolean(),
    i7: z.boolean(),
  }),

  riesgoSuicida: z.object({
    i8: z.boolean(),
    i9: z.boolean(),
    plan: z.boolean(),
    intencion: z.boolean(),
    preparacion: z.boolean(),
  }),

  funcionamiento: z.object({
    i10: escala03,
  }),

  termometro: escala010,

  derivadoA: z.string().optional(),
});

export type TriajeAdultosFormValues = z.infer<typeof triajeAdultosSchema>;