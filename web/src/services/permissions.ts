import { getStoredUser } from "./session";

export type UserRole =
  | "ADMIN"
  | "COORDINADOR"
  | "SUPERVISOR"
  | "PSICOLOGO"
  | "UNKNOWN";

type StoredUserLike = {
  id?: string;
  rol?: string;
  role?: string;
  campamentoId?: string;
  usuario?: {
    id?: string;
    rol?: string;
    role?: string;
  };
  user?: {
    id?: string;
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

export function getCurrentUserCampamentoId(): string | null {
  const user = getStoredUser() as StoredUserLike | null;
  return user?.campamentoId ?? null;
}

export function getCurrentUserId(): string | null {
  const user = getStoredUser() as StoredUserLike | null;
  return user?.id ?? user?.usuario?.id ?? user?.user?.id ?? null;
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
  return isClinicalUser(role);
}

export function canViewTriajes(role: UserRole) {
  return isClinicalUser(role);
}

export function canAttendAlertas(role: UserRole) {
  return isClinicalUser(role);
}

export function canViewPsicologos(role: UserRole) {
  return isAdmin(role) || isCoordinator(role);
}

// Solo ADMIN puede crear psicólogos
export function canCreatePsicologo(role: UserRole) {
  return isAdmin(role);
}

// ADMIN puede editar todos, SUPERVISOR solo puede editar psicólogos de su campamento
export function canEditPsicologo(role: UserRole, psicologoCampamentoId?: string | null) {
  if (isAdmin(role)) return true;
  if (role === "SUPERVISOR" || role === "COORDINADOR") {
    const userCampamentoId = getCurrentUserCampamentoId();
    return userCampamentoId && psicologoCampamentoId && userCampamentoId === psicologoCampamentoId;
  }
  return false;
}

// ADMIN y PSICÓLOGO pueden crear pacientes, SUPERVISOR no
export function canCreatePaciente(role: UserRole) {
  return isAdmin(role) || isPsychologist(role);
}

export function canApplyTriaje(role: UserRole) {
  return isClinicalUser(role);
}

export function canViewPacienteActions(role: UserRole) {
  return isClinicalUser(role);
}

// ADMIN puede editar todos, PSICÓLOGO solo sus pacientes
export function canEditPaciente(role: UserRole, pacientePsicologoId?: string | null) {
  if (isAdmin(role)) return true;
  if (isPsychologist(role)) {
    const userId = getCurrentUserId();
    return userId && pacientePsicologoId && userId === pacientePsicologoId;
  }
  return false;
}

export function canOverrideTriaje(role: UserRole) {
  return isAdmin(role) || isCoordinator(role);
}

export function canManagePsicologos(role: UserRole) {
  return isAdmin(role) || isCoordinator(role);
}