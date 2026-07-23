import { apiFetch } from "./http";

export type PsicologoApi = {
  id?: string | number;

  nombre?: string;
  name?: string;
  email?: string;

  rol?: string;
  role?: string;
  estado?: string;
  status?: string;

  titulo?: string;
  numeroPsicologo?: string;
  cedula?: string;
  especializacion?: string;
  comision?: string;
  campamentoId?: string; // <-- CAMBIADO

  telefono?: string;
  casosAsignados?: number;
  casosRojos?: number;

  ultimoAcceso?: string;
  createdAt?: string;
  updatedAt?: string;

  usuario?: {
    id?: string | number;
    nombre?: string;
    name?: string;
    email?: string;
    rol?: string;
    role?: string;
  };

  user?: {
    id?: string | number;
    nombre?: string;
    name?: string;
    email?: string;
    rol?: string;
    role?: string;
    isActive?: boolean;
    lastLoginAt?: string | null;
  };

  cuenta?: {
    id?: string | number;
    nombre?: string;
    name?: string;
    email?: string;
    rol?: string;
    role?: string;
  };

  usuarioEmail?: string;
};

export type RolUsuario = "PSICOLOGO" | "SUPERVISOR" | "ADMIN";

export type CreatePsicologoRequest = {
  nombre: string;
  email: string;
  password: string;
  titulo: string;
  numeroPsicologo: string;
  cedula: string;
  especializacion: string;
  comision: string;
  campamentoId: string; // <-- CAMBIADO
  role?: RolUsuario;
};

export type UpdatePsicologoRequest = Partial<CreatePsicologoRequest> & {
  estado?: string;
  status?: string;
};

type PsicologosEnvelope =
  | PsicologoApi[]
  | {
      data?: PsicologoApi[];
      psicologos?: PsicologoApi[];
      items?: PsicologoApi[];
    };

type PsicologoEnvelope =
  | PsicologoApi
  | {
      data?: PsicologoApi;
      psicologo?: PsicologoApi;
      item?: PsicologoApi;
    };

export async function getPsicologos() {
  const response = await apiFetch<PsicologosEnvelope>("/psicologos", {
    method: "GET",
    auth: true,
  });

  if (Array.isArray(response)) {
    return response;
  }

  return response.data ?? response.psicologos ?? response.items ?? [];
}

export async function getPsicologoById(
  id: string | number
): Promise<PsicologoApi> {
  const response = await apiFetch<PsicologoEnvelope>(`/psicologos/${id}`, {
    method: "GET",
    auth: true,
  });

  if ("data" in response && response.data) {
    return response.data;
  }

  if ("psicologo" in response && response.psicologo) {
    return response.psicologo;
  }

  if ("item" in response && response.item) {
    return response.item;
  }

  return response as PsicologoApi;
}

export async function createPsicologo(payload: CreatePsicologoRequest) {
  return apiFetch<PsicologoApi>("/psicologos", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export async function updatePsicologo(
  id: string | number,
  payload: UpdatePsicologoRequest
) {
  return apiFetch<PsicologoApi>(`/psicologos/${id}`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export async function changePsicologoRole(
  id: string | number,
  role: RolUsuario
) {
  return apiFetch<PsicologoApi>(`/psicologos/${id}/role`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify({ role }),
  });
}

export async function setPsicologoEstado(
  id: string | number,
  isActive: boolean
) {
  return apiFetch<PsicologoApi>(`/psicologos/${id}/estado`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify({ isActive }),
  });
}