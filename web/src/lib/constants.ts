import type {
  CategoriaPaciente,
  Semaforo,
  Sexo,
  Sintoma,
  StatusPaciente,
} from "@/types/pacientes";

export const SEXO_OPTIONS: Sexo[] = ["FEMENINO", "MASCULINO"];

export const CATEGORIA_OPTIONS: CategoriaPaciente[] = [
  "NINO",
  "ADOLESCENTE",
  "ADULTO",
  "PERSONAL",
];

export const STATUS_OPTIONS: StatusPaciente[] = [
  "PAP",
  "INTERVENCION_CRISIS",
  "PSICOTERAPIA_BREVE",
  "SEGUIMIENTO",
  "REFERIDO",
  "SESION_GRUPAL",
];

export const SINTOMAS_OPTIONS: Sintoma[] = [
  "DEPRESION",
  "ANSIEDAD",
  "TRAUMA",
  "DOLOR_FISICO",
  "NA",
];

export const SEMAFORO_OPTIONS: Semaforo[] = [
  "VERDE",
  "AMARILLO",
  "ROJO",
];

export function sugerirCategoriaPorEdad(edad: number): CategoriaPaciente {
  if (edad <= 10) return "NINO";
  if (edad <= 17) return "ADOLESCENTE";
  return "ADULTO";
}