import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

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
}
