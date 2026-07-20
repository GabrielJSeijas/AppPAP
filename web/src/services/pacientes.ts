import { apiFetch } from "./http";

export type PacienteApi = {
  id?: string | number;
  nombre?: string;
  name?: string;
  edad?: number;
  sexo?: string;
  genero?: string;
  categoria?: string;
  documento?: string;
  cedula?: string;
  telefono?: string;
  ubicacion?: string;
  campamento?: string;
  estado?: string;
  status?: string;
  semaforo?: string;
  prioridad?: string;
  motivoConsulta?: string;
  motivo?: string;
  sectorVivienda?: string;
  psicologoAsignado?: string;
  psicologo?: string;
  createdAt?: string;
  fechaRegistro?: string;
  sintomas?: string[];
  sintomasDetectados?: string[];
  symptoms?: string[];
  riesgoSuicida?: boolean;
};

type PacientesEnvelope =
  | PacienteApi[]
  | {
      data?: PacienteApi[];
      pacientes?: PacienteApi[];
      items?: PacienteApi[];
    };

type PacienteEnvelope =
  | PacienteApi
  | {
      data?: PacienteApi;
      paciente?: PacienteApi;
      item?: PacienteApi;
    };

export async function getPacientes() {
  const response = await apiFetch<PacientesEnvelope>("/pacientes", {
    method: "GET",
    auth: true,
  });

  if (Array.isArray(response)) {
    return response;
  }

  return response.data ?? response.pacientes ?? response.items ?? [];
}

export async function getPacienteById(
  id: string | number
): Promise<PacienteApi> {
  const response = await apiFetch<PacienteEnvelope>(`/pacientes/${id}`, {
    method: "GET",
    auth: true,
  });

  if ("data" in response && response.data) {
    return response.data;
  }

  if ("paciente" in response && response.paciente) {
    return response.paciente;
  }

  if ("item" in response && response.item) {
    return response.item;
  }

  return response as PacienteApi;
}

export type CreatePacienteRequest = {
  nombre: string;
  edad: number;
  sexo: string;
  sectorVivienda: string;
  categoria: string;
  motivoConsulta: string;
  status: string;
  necesidades?: string;
  sintomas: string[];
  riesgoSuicida: boolean;
};

export async function createPaciente(
  payload: CreatePacienteRequest
): Promise<PacienteApi> {
  const response = await apiFetch<PacienteEnvelope>("/pacientes", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });

  if ("data" in response && response.data) {
    return response.data;
  }

  if ("paciente" in response && response.paciente) {
    return response.paciente;
  }

  if ("item" in response && response.item) {
    return response.item;
  }

  return response as PacienteApi;
}

export type UpdatePacienteRequest = Partial<CreatePacienteRequest>;

export async function updatePaciente(
  id: string | number,
  payload: UpdatePacienteRequest
): Promise<PacienteApi> {
  const response = await apiFetch<PacienteEnvelope>(`/pacientes/${id}`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify(payload),
  });

  if ("data" in response && response.data) {
    return response.data;
  }

  if ("paciente" in response && response.paciente) {
    return response.paciente;
  }

  if ("item" in response && response.item) {
    return response.item;
  }

  return response as PacienteApi;
}