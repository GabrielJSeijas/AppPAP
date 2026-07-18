export const ACCESS_TOKEN_KEY = "app_pap_access_token";
export const REFRESH_TOKEN_KEY = "app_pap_refresh_token";
export const USER_KEY = "app_pap_user";
export const SESSION_COOKIE_KEY = "app_pap_session";

export function getAccessToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function saveAccessToken(accessToken: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;

  const user = localStorage.getItem(USER_KEY);

  if (!user) return null;

  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
}

export function saveSession({
  accessToken,
  refreshToken,
  user,
}: {
  accessToken: string;
  refreshToken?: string;
  user: unknown;
}) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  localStorage.setItem(USER_KEY, JSON.stringify(user));

  // 7 días: igual a la duración del refreshToken en el backend.
  document.cookie =
    `${SESSION_COOKIE_KEY}=true; path=/; max-age=604800; SameSite=Lax`;
}

export function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);

  document.cookie =
    `${SESSION_COOKIE_KEY}=; path=/; max-age=0; SameSite=Lax`;
}
