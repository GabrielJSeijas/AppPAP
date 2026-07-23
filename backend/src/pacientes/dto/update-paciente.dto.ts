import { ApiPropertyOptional } from '@nestjs/swagger';
import { Categoria, Sexo, Sintoma, StatusCaso } from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class UpdatePacienteDto {
  @ApiPropertyOptional({ example: 'María González' })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiPropertyOptional({ example: 34 })
  @IsOptional()
  @IsInt()
  @Min(0)
  edad?: number;

  @ApiPropertyOptional({ enum: Sexo, example: Sexo.FEMENINO })
  @IsOptional()
  @IsEnum(Sexo)
  sexo?: Sexo;

  @ApiPropertyOptional({ example: 'Sector 3' })
  @IsOptional()
  @IsString()
  sectorVivienda?: string;

  @ApiPropertyOptional({ enum: Categoria, example: Categoria.ADULTO })
  @IsOptional()
  @IsEnum(Categoria)
  categoria?: Categoria;

  @ApiPropertyOptional({
    example: 'Refiere insomnio y angustia desde el sismo',
  })
  @IsOptional()
  @IsString()
  motivoConsulta?: string;

  @ApiPropertyOptional({ enum: StatusCaso })
  @IsOptional()
  @IsEnum(StatusCaso)
  status?: StatusCaso;

  @ApiPropertyOptional({ example: 'Requiere seguimiento nutricional' })
  @IsOptional()
  @IsString()
  necesidades?: string;

  @ApiPropertyOptional({ enum: Sintoma, isArray: true })
  @IsOptional()
  @IsArray()
  @IsEnum(Sintoma, { each: true })
  sintomas?: Sintoma[];

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  riesgoSuicida?: boolean;
}
