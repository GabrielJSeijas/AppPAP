import { SetMetadata } from '@nestjs/common';

export const AUDIT_KEY = 'audit';

export interface AuditMetadata {
  accion: string;
  entidad: string;
}

// Marca un endpoint para que el AuditInterceptor registre en AuditLog quién
// hizo qué sobre qué entidad, sin tener que llamar al AuditService a mano
// en cada servicio (ver src/audit/interceptors/audit.interceptor.ts).
export const AuditLog = (accion: string, entidad: string) =>
  SetMetadata(AUDIT_KEY, { accion, entidad } satisfies AuditMetadata);
