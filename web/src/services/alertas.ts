import { apiFetch } from "./http";

export type AlertaApi = {
  id?: string | number;
  pacienteId?: string | number;
  triajeId?: string | number;

  paciente?: string | {
    id?: string | number;
    nombre?: string;
    name?: string;
    edad?: number;
    categoria?: string;
  };

  triaje?: {
    id?: string | number;
    resultadoFinal?: string;
    semaforo?: string;
    resultado?: string;
  };

  pacienteNombre?: string;
  edad?: number;
  categoria?: string;

  riesgo?: string;
  motivo?: string;
  descripcion?: string;
  mensaje?: string;

  psicologo?: string | {
    nombre?: string;
    name?: string;
    email?: string;
  };

  psicologoNombre?: string;

  fecha?: string;
  createdAt?: string;
  fechaCreacion?: string;

  estado?: string;
  status?: string;
  atendida?: boolean;
};

type AlertasEnvelope =
  | AlertaApi[]
  | {
      data?: AlertaApi[];
      alertas?: AlertaApi[];
      items?: AlertaApi[];
    };

export async function getAlertas() {
  const response = await apiFetch<AlertasEnvelope>("/alertas", {
    method: "GET",
    auth: true,
  });

  if (Array.isArray(response)) {
    return response;
  }

  return response.data ?? response.alertas ?? response.items ?? [];
}

export async function atenderAlerta(id: string | number) {
  return apiFetch<unknown>(`/alertas/${id}/atender`, {
    method: "PATCH",
    auth: true,
  });
}