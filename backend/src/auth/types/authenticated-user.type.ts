import { Psicologo, Role } from '@prisma/client';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
  psicologo: Psicologo | null;
  lastLoginAt: Date | null;
}
