export type Sexo = "FEMENINO" | "MASCULINO";

export type CategoriaPaciente =
  | "NINO"
  | "ADOLESCENTE"
  | "ADULTO"
  | "PERSONAL";

export type StatusPaciente =
  | "PAP"
  | "INTERVENCION_CRISIS"
  | "PSICOTERAPIA_BREVE"
  | "SEGUIMIENTO"
  | "REFERIDO"
  | "SESION_GRUPAL";

export type Sintoma =
  | "DEPRESION"
  | "ANSIEDAD"
  | "TRAUMA"
  | "DOLOR_FISICO"
  | "NA";

export type Semaforo = "VERDE" | "AMARILLO" | "ROJO";

export interface Paciente {
  id: string;
  nombre: string;
  edad: number;
  sexo: Sexo;
  sectorVivienda: string;
  categoria: CategoriaPaciente;
  motivoConsulta: string;
  status: StatusPaciente;
  necesidades?: string;
  sintomas: Sintoma[];
  riesgoSuicida: boolean;
  semaforo?: Semaforo;
}