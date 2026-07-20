import { z } from "zod";

export const pacienteSchema = z.object({
  nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),

  edad: z
    .number({
      error: "La edad es obligatoria",
    })
    .int("La edad debe ser un número entero")
    .min(0, "La edad no puede ser negativa")
    .max(120, "La edad no puede ser mayor a 120"),

  sexo: z.enum(["FEMENINO", "MASCULINO"], {
    error: "Selecciona el sexo",
  }),

  sectorVivienda: z
    .string()
    .min(2, "Indica el sector, refugio o zona de vivienda"),

  categoria: z.enum(["NINO", "ADOLESCENTE", "ADULTO", "PERSONAL"], {
    error: "Selecciona la categoría",
  }),

  motivoConsulta: z
    .string()
    .min(5, "Describe brevemente el motivo de consulta"),

  status: z.enum(
    [
      "PAP",
      "INTERVENCION_CRISIS",
      "PSICOTERAPIA_BREVE",
      "SEGUIMIENTO",
      "REFERIDO",
      "SESION_GRUPAL",
    ],
    {
      error: "Selecciona el status",
    }
  ),

  necesidades: z.string().optional(),

  sintomas: z
    .array(
      z.enum(["DEPRESION", "ANSIEDAD", "TRAUMA", "DOLOR_FISICO", "NA"])
    )
    .min(1, "Selecciona al menos un síntoma"),

  riesgoSuicida: z.boolean(),
});

export type PacienteFormValues = z.infer<typeof pacienteSchema>;