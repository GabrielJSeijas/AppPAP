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
  
  storageKey?: string;
  mimeType?: string;
  sizeBytes?: number;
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

export type PresignedUploadResponse = {
  uploadUrl: string;
  storageKey: string;
};

export async function getPresignedUploadUrl(
  pacienteId: string,
  filename: string,
  mimeType: string,
  sizeBytes: number
) {
  return apiFetch<PresignedUploadResponse>(
    `/pacientes/${pacienteId}/pruebas/presigned-upload`,
    {
      method: "POST",
      auth: true,
      body: JSON.stringify({ filename, mimeType, sizeBytes }),
    }
  );
}

export async function uploadFileToR2(
  uploadUrl: string,
  file: File
): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: {
      "Content-Type": file.type,
    },
  });

  if (!response.ok) {
    throw new Error("Error subiendo archivo a R2");
  }
}

export async function confirmPrueba(
  pacienteId: string,
  data: {
    titulo: string;
    tipo: string;
    storageKey: string;
    mimeType: string;
    sizeBytes: number;
  }
) {
  return apiFetch<PruebaApi>(`/pacientes/${pacienteId}/pruebas`, {
    method: "POST",
    auth: true,
    body: JSON.stringify(data),
  });
}

export async function getPruebaDownloadUrl(pruebaId: string) {
  const response = await apiFetch<{ downloadUrl: string }>(
    `/pruebas/${pruebaId}/download`,
    {
      method: "GET",
      auth: true,
    }
  );
  return response.downloadUrl;
}