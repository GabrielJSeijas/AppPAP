import { apiFetch } from "./http";

export type TriajeApi = {
  id?: string | number;
  pacienteId?: string | number;
  tipo?: string;
  tipoTriaje?: string;
  resultadoFinal?: string;
  resultado?: string;
  semaforo?: string;
  evaluador?: string;
  evaluadorNombre?: string;
  psicologo?: string | {
    nombre?: string;
    name?: string;
    email?: string;
  };
  psicologoAsignado?: string;
  derivadoA?: string | null;
  derivacion?: string | null;
  fecha?: string;
  fechaAplicacion?: string;
  createdAt?: string;
};

type TriajesEnvelope =
  | TriajeApi[]
  | {
      data?: TriajeApi[];
      triajes?: TriajeApi[];
      items?: TriajeApi[];
    };

export async function getTriajesByPacienteId(pacienteId: string | number) {
  const response = await apiFetch<TriajesEnvelope>(
    `/pacientes/${pacienteId}/triajes`,
    {
      method: "GET",
      auth: true,
    }
  );

  if (Array.isArray(response)) {
    return response;
  }

  return response.data ?? response.triajes ?? response.items ?? [];
}