import { ApiPropertyOptional } from '@nestjs/swagger';
import { Categoria, ResultadoTriaje, StatusCaso } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class QueryPacientesDto {
  @ApiPropertyOptional({ description: 'Búsqueda por nombre' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: Categoria })
  @IsOptional()
  @IsEnum(Categoria)
  categoria?: Categoria;

  @ApiPropertyOptional({ enum: StatusCaso })
  @IsOptional()
  @IsEnum(StatusCaso)
  status?: StatusCaso;

  @ApiPropertyOptional({ enum: ResultadoTriaje })
  @IsOptional()
  @IsEnum(ResultadoTriaje)
  semaforo?: ResultadoTriaje;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
}
