import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class UpdatePsicologoDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiPropertyOptional({
    description: 'Solo ADMIN puede modificar este campo',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Nueva contraseña del usuario',
  })
  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;

  @ApiPropertyOptional({
    description: 'Solo ADMIN puede modificar este campo',
  })
  @IsOptional()
  @IsString()
  numeroPsicologo?: string;

  @ApiPropertyOptional({
    description: 'Solo ADMIN puede modificar este campo',
  })
  @IsOptional()
  @IsString()
  cedula?: string;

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

  @ApiPropertyOptional({
    description: 'ID del campamento. Solo ADMIN puede modificar este campo',
  })
  @IsOptional()
  @IsUUID()
  campamentoId?: string;
}
