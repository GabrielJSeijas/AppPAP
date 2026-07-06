import { z } from "zod";

const escala02 = z.number().min(0).max(2);

export const triajeNnaSchema = z.object({
  cuidador: z.object({
    c1: z.boolean(),
    c2: z.boolean(),
    c3: z.boolean(),
  }),

  autorreporte: z.object({
    n1: escala02,
    n2: escala02,
    n3: escala02,
    n4: escala02,
    n5: escala02,
    n6: escala02,
    n7: z.boolean(),
  }),

  menorNoAcompanado: z.boolean(),
  cuidadorEnRojo: z.boolean(),
  derivadoA: z.string().optional(),
});

export type TriajeNnaFormValues = z.infer<typeof triajeNnaSchema>;