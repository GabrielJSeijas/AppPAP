import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdatePsicologoDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  titulo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  especializacion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comision?: string;

  @ApiPropertyOptional({ description: 'ID del psicólogo supervisor de equipo' })
  @IsOptional()
  @IsUUID()
  supervisorId?: string;
}
