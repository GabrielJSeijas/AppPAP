import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';
import { AuditService } from '../audit.service';
import { AUDIT_KEY, AuditMetadata } from '../decorators/audit-log.decorator';

interface RequestWithUser {
  user?: AuthenticatedUser;
  params: Record<string, string>;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly auditService: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const metadata = this.reflector.get<AuditMetadata | undefined>(
      AUDIT_KEY,
      context.getHandler(),
    );
    if (!metadata) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    return next.handle().pipe(
      tap((data: unknown) => {
        if (!user) return;

        const entidadId = request.params?.id ?? this.extractId(data);
        if (!entidadId) return;

        void this.auditService.record({
          userId: user.id,
          accion: metadata.accion,
          entidad: metadata.entidad,
          entidadId,
        });
      }),
    );
  }

  private extractId(data: unknown): string | undefined {
    if (data && typeof data === 'object' && 'id' in data) {
      const { id } = data;
      return typeof id === 'string' ? id : undefined;
    }
    return undefined;
  }
}
