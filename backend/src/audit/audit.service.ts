import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface AuditEntry {
  userId: string;
  accion: string;
  entidad: string;
  entidadId: string;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async record(entry: AuditEntry) {
    try {
      await this.prisma.auditLog.create({ data: entry });
    } catch (error) {
      this.logger.error(
        `No se pudo registrar auditoría (${entry.accion} ${entry.entidad}:${entry.entidadId})`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}
