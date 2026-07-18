import { clearSession, getAccessToken, getRefreshToken, saveAccessToken } from "./session";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiFetchOptions = RequestInit & {
  token?: string | null;
  auth?: boolean;
};

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken || !API_BASE_URL) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        if (!response.ok) return null;

        const data = (await response.json()) as { accessToken?: string };
        if (!data.accessToken) return null;

        saveAccessToken(data.accessToken);
        return data.accessToken;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function logoutAndRedirect() {
  clearSession();

  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
  isRetry = false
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
    if (!isRetry) {
      const newAccessToken = await refreshAccessToken();

      if (newAccessToken) {
        return apiFetch<T>(path, options, true);
      }
    }

    logoutAndRedirect();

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
