export type RolPsicologo = "PSICOLOGO" | "COORDINADOR" | "ADMIN";

export type EstadoPsicologo = "ACTIVO" | "INACTIVO";

export interface Psicologo {
  id: string;
  nombre: string;
  email: string;
  titulo: string;
  numeroPsicologo: string;
  cedula: string;
  especializacion: string;
  comision: string;
  rol: RolPsicologo;
  estado: EstadoPsicologo;
  casosAsignados: number;
  casosRojos: number;
  ultimoAcceso: string;
}