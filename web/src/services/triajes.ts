import { apiFetch } from "./http";

export type TriajeApi = {
  id?: string | number;
  pacienteId?: string | number;

  paciente?: {
    id?: string | number;
    nombre?: string;
    name?: string;
    edad?: number;
    categoria?: string;
    sectorVivienda?: string;
    motivoConsulta?: string;
    status?: string;
  };

  tipo?: string;
  tipoTriaje?: string;

  resultadoCalculado?: string;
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

  respuestas?: unknown;
  answers?: unknown;
  detalle?: unknown;
};

type TriajesEnvelope =
  | TriajeApi[]
  | {
      data?: TriajeApi[];
      triajes?: TriajeApi[];
      items?: TriajeApi[];
    };

type TriajeEnvelope =
  | TriajeApi
  | {
      data?: TriajeApi;
      triaje?: TriajeApi;
      item?: TriajeApi;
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

export async function getTriajeById(id: string | number): Promise<TriajeApi> {
  const response = await apiFetch<TriajeEnvelope>(`/triajes/${id}`, {
    method: "GET",
    auth: true,
  });

  if ("data" in response && response.data) {
    return response.data;
  }

  if ("triaje" in response && response.triaje) {
    return response.triaje;
  }

  if ("item" in response && response.item) {
    return response.item;
  }

  return response as TriajeApi;
}

export type CreateTriajeRequest = {
  tipo: "ADULTOS" | "NNA";
  respuestas: unknown;
};

export async function createTriaje(
  pacienteId: string | number,
  payload: CreateTriajeRequest
) {
  const response = await apiFetch<TriajeEnvelope>(
    `/pacientes/${pacienteId}/triajes`,
    {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    }
  );

  if ("data" in response && response.data) {
    return response.data;
  }

  if ("triaje" in response && response.triaje) {
    return response.triaje;
  }

  if ("item" in response && response.item) {
    return response.item;
  }

  return response as TriajeApi;
}