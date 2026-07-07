export const ACCESS_TOKEN_KEY = "app_pap_access_token";
export const USER_KEY = "app_pap_user";
export const SESSION_COOKIE_KEY = "app_pap_mock_session";

export function getAccessToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(ACCESS_TOKEN_KEY);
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
  user,
}: {
  accessToken: string;
  user: unknown;
}) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));

  document.cookie =
    `${SESSION_COOKIE_KEY}=true; path=/; max-age=86400; SameSite=Lax`;
}

export function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);

  document.cookie =
    `${SESSION_COOKIE_KEY}=; path=/; max-age=0; SameSite=Lax`;
}