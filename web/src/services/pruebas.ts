import { apiFetch } from "./http";

export type PruebaApi = {
  id?: string | number;
  pacienteId?: string | number;

  titulo?: string;
  nombre?: string;
  tipo?: string;
  estado?: string;
  status?: string;

  fecha?: string;
  createdAt?: string;
  updatedAt?: string;

  evaluador?: string | {
    nombre?: string;
    name?: string;
    email?: string;
  };
  evaluadorNombre?: string;
  psicologo?: string | {
    nombre?: string;
    name?: string;
    email?: string;
  };

  descripcion?: string;
  observaciones?: string;

  archivoNombre?: string;
  filename?: string;
  fileName?: string;

  url?: string;
  downloadUrl?: string;
};

type PruebasEnvelope =
  | PruebaApi[]
  | {
      data?: PruebaApi[];
      pruebas?: PruebaApi[];
      items?: PruebaApi[];
    };

export async function getPruebasByPacienteId(pacienteId: string | number) {
  const response = await apiFetch<PruebasEnvelope>(
    `/pacientes/${pacienteId}/pruebas`,
    {
      method: "GET",
      auth: true,
    }
  );

  if (Array.isArray(response)) {
    return response;
  }

  return response.data ?? response.pruebas ?? response.items ?? [];
}
