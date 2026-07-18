import { apiFetch } from "./http";

export type CampamentoApi = {
  id: string;
  nombre: string;
  sector?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateCampamentoRequest = {
  nombre: string;
  sector?: string;
};

type CampamentosEnvelope = 
  | CampamentoApi[] 
  | { data?: CampamentoApi[]; campamentos?: CampamentoApi[] };

export async function getCampamentos() {
  const response = await apiFetch<CampamentosEnvelope>("/campamentos", {
    method: "GET",
    auth: true,
  });

  if (Array.isArray(response)) {
    return response;
  }

  return response.data ?? response.campamentos ?? [];
}

export async function createCampamento(payload: CreateCampamentoRequest) {
  return apiFetch<CampamentoApi>("/campamentos", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export async function updateCampamento(
  id: string,
  payload: Partial<CreateCampamentoRequest>
) {
  return apiFetch<CampamentoApi>(`/campamentos/${id}`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify(payload),
  });
}