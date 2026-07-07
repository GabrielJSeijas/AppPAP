import { getAccessToken } from "./session";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiFetchOptions = RequestInit & {
  token?: string | null;
  auth?: boolean;
};

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_URL no está definida");
  }

  const { token, auth = false, headers, ...rest } = options;

  const accessToken = token ?? (auth ? getAccessToken() : null);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
  });

  if (auth && response.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("app_pap_access_token");
    localStorage.removeItem("app_pap_user");

    document.cookie =
      "app_pap_mock_session=; path=/; max-age=0; SameSite=Lax";

    window.location.href = "/login";

    throw new Error("Sesión expirada");
  }

  if (!response.ok) {
    let message = `Error ${response.status}`;

    try {
      const errorBody = await response.json();
      message = errorBody.message ?? errorBody.error ?? message;
    } catch {
      // Si no viene JSON, dejamos el error genérico.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}