import { apiFetch } from "./http";

export type DashboardResponse = {
  campamento?: string;
  totalPacientes?: number;
  atendidosHoy?: {
    ninos?: number;
    adolescentes?: number;
    adultos?: number;
    personal?: number;
  };
  psicologosActivos?: number;
  semaforo?: {
    VERDE?: number;
    AMARILLO?: number;
    ROJO?: number;
  };
  sintomasFrecuentes?: Array<{
    sintoma: string;
    count: number;
  }>;
  distribucionSexo?: Array<{
    name: string;
    value: number;
  }>;
  atencionesDiarias?: Array<{
    fecha: string;
    ninos: number;
    adolescentes: number;
    adultos: number;
    personal: number;
  }>;
  alertas?: Array<{
    id: string;
    paciente: string;
    edad: number;
    categoria: string;
    riesgo: string;
    psicologo: string;
    fecha: string;
  }>;
};

type DashboardEnvelope =
  | DashboardResponse
  | {
      data?: DashboardResponse;
      dashboard?: DashboardResponse;
    };

export async function getDashboard() {
  const response = await apiFetch<DashboardEnvelope>("/dashboard", {
    method: "GET",
    auth: true,
  });

  const wrapped = response as {
    data?: DashboardResponse;
    dashboard?: DashboardResponse;
  };

  return wrapped.data ?? wrapped.dashboard ?? (response as DashboardResponse);
}