import { apiFetch } from "./http";

export type LoginRequest = {
  email: string;
  password: string;
};

type RawLoginResponse = {
  accessToken?: string;
  refreshToken?: string;
  token?: string;
  user?: {
    id?: string;
    nombre?: string;
    name?: string;
    email?: string;
    rol?: string;
    role?: string;
  };
  usuario?: {
    id?: string;
    nombre?: string;
    name?: string;
    email?: string;
    rol?: string;
    role?: string;
  };
};

export type LoginResponse = {
  accessToken: string;
  refreshToken?: string;
  user: {
    id?: string;
    nombre?: string;
    name?: string;
    email?: string;
    rol?: string;
    role?: string;
  };
};

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const data = await apiFetch<RawLoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  const accessToken = data.accessToken ?? data.token;
  const user = data.user ?? data.usuario;

  if (!accessToken) {
    throw new Error("El backend no devolvió accessToken");
  }

  return {
    accessToken,
    refreshToken: data.refreshToken,
    user: user ?? {},
  };
}

type RawCurrentUserResponse = {
  id?: string;
  email?: string;
  role?: string;
  lastLoginAt?: string | null;
  psicologo?: {
    id?: string;
    nombre?: string;
    titulo?: string;
    numeroPsicologo?: string;
    cedula?: string;
    especializacion?: string;
    comision?: string;
    campamentoId?: string | null;
    casosAsignados?: number;
    casosRojos?: number;
  } | null;
};

export type CurrentUserResponse = {
  id?: string;
  psicologoId?: string;
  nombre?: string;
  name?: string;
  email?: string;
  role?: string;
  titulo?: string;
  numeroPsicologo?: string;
  cedula?: string;
  especializacion?: string;
  comision?: string;
  campamentoId?: string | null;
  casosAsignados?: number;
  casosRojos?: number;
  lastLoginAt?: string | null;
};

export async function getCurrentUser(): Promise<CurrentUserResponse> {
  const raw = await apiFetch<RawCurrentUserResponse>("/auth/me", {
    method: "GET",
    auth: true,
  });

  const psicologo = raw.psicologo ?? null;

  return {
    id: raw.id,
    psicologoId: psicologo?.id,
    nombre: psicologo?.nombre,
    email: raw.email,
    role: raw.role,
    titulo: psicologo?.titulo,
    numeroPsicologo: psicologo?.numeroPsicologo,
    cedula: psicologo?.cedula,
    especializacion: psicologo?.especializacion,
    comision: psicologo?.comision,
    campamentoId: psicologo?.campamentoId ?? undefined,
    casosAsignados: psicologo?.casosAsignados,
    casosRojos: psicologo?.casosRojos,
    lastLoginAt: raw.lastLoginAt ?? null,
  };
}