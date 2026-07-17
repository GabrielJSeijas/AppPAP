import { apiFetch } from "./http";

export type LoginRequest = {
  email: string;
  password: string;
};

type RawLoginResponse = {
  accessToken?: string;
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
    user: user ?? {},
  };
}

export type CurrentUserResponse = {
  id?: string;
  nombre?: string;
  name?: string;
  email?: string;
  rol?: string;
  role?: string;
  estado?: string;
  titulo?: string;
  numeroPsicologo?: string;
  cedula?: string;
  especializacion?: string;
  comision?: string;
  lastLoginAt?: string | null;
};

export async function getCurrentUser() {
  return apiFetch<CurrentUserResponse>("/auth/me", {
    method: "GET",
    auth: true,
  });
}