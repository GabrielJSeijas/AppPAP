import { ApiPropertyOptional } from '@nestjs/swagger';
import { Sintoma, StatusCaso } from '@prisma/client';
import { IsArray, IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdatePacienteDto {
  @ApiPropertyOptional({ enum: StatusCaso })
  @IsOptional()
  @IsEnum(StatusCaso)
  status?: StatusCaso;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  necesidades?: string;

  @ApiPropertyOptional({ enum: Sintoma, isArray: true })
  @IsOptional()
  @IsArray()
  @IsEnum(Sintoma, { each: true })
  sintomas?: Sintoma[];
}
