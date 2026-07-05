export type TipoPrueba =
  | "DIBUJO_LIBRE"
  | "FAMILIA"
  | "CASA_ARBOL_PERSONA"
  | "RELATO"
  | "OTRA";

export type EstadoPrueba = "REGISTRADA" | "EN_REVISION" | "REVISADA";

export interface PruebaPaciente {
  id: string;
  pacienteId: string;
  tipo: TipoPrueba;
  titulo: string;
  descripcion?: string;
  archivoNombre?: string;
  estado: EstadoPrueba;
  evaluador: string;
  fecha: string;
  observaciones?: string;
}