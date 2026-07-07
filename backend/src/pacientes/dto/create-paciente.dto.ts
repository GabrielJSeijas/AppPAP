import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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

export class CreatePacienteDto {
  @ApiProperty({ example: 'María González' })
  @IsString()
  nombre: string;

  @ApiProperty({ example: 34 })
  @IsInt()
  @Min(0)
  edad: number;

  @ApiProperty({ enum: Sexo, example: Sexo.FEMENINO })
  @IsEnum(Sexo)
  sexo: Sexo;

  @ApiProperty({ example: 'Sector 3' })
  @IsString()
  sectorVivienda: string;

  @ApiProperty({ enum: Categoria, example: Categoria.ADULTO })
  @IsEnum(Categoria)
  categoria: Categoria;

  @ApiProperty({ example: 'Refiere insomnio y angustia desde el sismo' })
  @IsString()
  motivoConsulta: string;

  @ApiProperty({ enum: StatusCaso, example: StatusCaso.PAP })
  @IsEnum(StatusCaso)
  status: StatusCaso;

  @ApiPropertyOptional({ example: 'Requiere seguimiento nutricional' })
  @IsOptional()
  @IsString()
  necesidades?: string;

  @ApiProperty({ enum: Sintoma, isArray: true, example: [Sintoma.ANSIEDAD] })
  @IsArray()
  @IsEnum(Sintoma, { each: true })
  sintomas: Sintoma[];

  @ApiProperty({ example: false })
  @IsBoolean()
  riesgoSuicida: boolean;
}
