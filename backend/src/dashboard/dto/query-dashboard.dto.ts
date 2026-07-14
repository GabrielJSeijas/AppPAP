import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional, IsUUID } from 'class-validator';

export class QueryDashboardDto {
  @ApiPropertyOptional({
    description:
      'Fecha inicial (ISO 8601) del rango para "atendidosHoy". Si no se envía, se usa el día de hoy.',
  })
  @IsOptional()
  @IsISO8601()
  desde?: string;

  @ApiPropertyOptional({
    description:
      'Fecha final (ISO 8601) del rango para "atendidosHoy". Si no se envía, se usa el día de hoy.',
  })
  @IsOptional()
  @IsISO8601()
  hasta?: string;

  @ApiPropertyOptional({
    description:
      'ID del campamento a consultar. Solo aplica para ADMIN (por defecto ve todos los campamentos); SUPERVISOR y PSICOLOGO quedan acotados a su propio alcance sin importar este valor.',
  })
  @IsOptional()
  @IsUUID()
  campamentoId?: string;
}
