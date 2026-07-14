import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class CreatePsicologoDto {
  @ApiProperty({ example: 'psicologo@apppap.org' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123!' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'Ana Pérez' })
  @IsString()
  nombre: string;

  @ApiProperty({ example: 'Lic. en Psicología' })
  @IsString()
  titulo: string;

  @ApiProperty({ example: 'PSI-12345' })
  @IsString()
  numeroPsicologo: string;

  @ApiProperty({ example: 'V-12345678' })
  @IsString()
  cedula: string;

  @ApiProperty({ example: 'Trauma infantil' })
  @IsString()
  especializacion: string;

  @ApiProperty({ example: 'Área de salud mental' })
  @IsString()
  comision: string;

  @ApiPropertyOptional({ description: 'ID del psicólogo supervisor de equipo' })
  @IsOptional()
  @IsUUID()
  supervisorId?: string;

  @ApiPropertyOptional({
    enum: Role,
    default: Role.PSICOLOGO,
    description: 'Rol del usuario a crear (PSICOLOGO, SUPERVISOR o ADMIN)',
  })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({
    description:
      'ID del campamento al que pertenece. Requerido si el rol es PSICOLOGO o SUPERVISOR.',
  })
  @IsOptional()
  @IsUUID()
  campamentoId?: string;
}
