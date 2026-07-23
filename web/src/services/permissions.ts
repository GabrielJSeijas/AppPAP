import { getStoredUser } from "./session";

export type UserRole =
  | "ADMIN"
  | "COORDINADOR"
  | "SUPERVISOR"
  | "PSICOLOGO"
  | "UNKNOWN";

type StoredUserLike = {
  rol?: string;
  role?: string;
  usuario?: {
    rol?: string;
    role?: string;
  };
  user?: {
    rol?: string;
    role?: string;
  };
};

export function normalizeRole(value?: string | null): UserRole {
  const role = value?.toUpperCase();

  if (role === "ADMIN") return "ADMIN";
  if (role === "COORDINADOR") return "COORDINADOR";
  if (role === "SUPERVISOR") return "SUPERVISOR";
  if (role === "PSICOLOGO") return "PSICOLOGO";

  return "UNKNOWN";
}

export function getCurrentUserRole(): UserRole {
  const user = getStoredUser() as StoredUserLike | null;

  return normalizeRole(
    user?.rol ??
      user?.role ??
      user?.usuario?.rol ??
      user?.usuario?.role ??
      user?.user?.rol ??
      user?.user?.role
  );
}

export function isAdmin(role: UserRole) {
  return role === "ADMIN";
}

export function isCoordinator(role: UserRole) {
  return role === "COORDINADOR" || role === "SUPERVISOR";
}

export function isPsychologist(role: UserRole) {
  return role === "PSICOLOGO";
}

export function isClinicalUser(role: UserRole) {
  return isAdmin(role) || isCoordinator(role) || isPsychologist(role);
}

export function canViewDashboard(role: UserRole) {
  return isClinicalUser(role);
}

export function canViewPacientes(role: UserRole) {
  return isClinicalUser(role);
}

export function canViewAlertas(role: UserRole) {
  return isAdmin(role) || isCoordinator(role);
}

export function canViewTriajes(role: UserRole) {
  return isClinicalUser(role);
}

export function canAttendAlertas(role: UserRole) {
  return isAdmin(role) || isCoordinator(role);
}

export function canViewPsicologos(role: UserRole) {
  return isClinicalUser(role);
}

export function canManagePsicologos(role: UserRole) {
  return isAdmin(role) || isCoordinator(role);
}

export function canCreatePsicologos(role: UserRole) {
  return isAdmin(role);
}

export function canDeletePsicologos(role: UserRole) {
  return isAdmin(role);
}

export function canCreatePaciente(role: UserRole) {
  return isClinicalUser(role);
}

export function canApplyTriaje(role: UserRole) {
  return isClinicalUser(role);
}

export function canViewPacienteActions(role: UserRole) {
  return isClinicalUser(role);
}

export function canEditPaciente(role: UserRole) {
  return isClinicalUser(role);
}

export function canOverrideTriaje(role: UserRole) {
  return isAdmin(role) || isCoordinator(role);
}