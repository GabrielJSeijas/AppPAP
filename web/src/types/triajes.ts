import type { Semaforo } from "@/types/pacientes";

export type TipoTriaje = "ADULTOS" | "NNA";

export interface TriajeResumen {
  id: string;
  pacienteId: string;
  tipo: TipoTriaje;
  resultadoCalculado: Semaforo;
  resultadoFinal: Semaforo;
  fecha: string;
  evaluador: string;
  derivadoA?: string;
  notasOverride?: string;
}