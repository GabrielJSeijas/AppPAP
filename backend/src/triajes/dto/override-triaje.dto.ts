import { ApiProperty } from '@nestjs/swagger';
import { ResultadoTriaje } from '@prisma/client';
import { IsEnum, IsString } from 'class-validator';

export class OverrideTriajeDto {
  @ApiProperty({ enum: ResultadoTriaje })
  @IsEnum(ResultadoTriaje)
  resultadoFinal: ResultadoTriaje;

  @ApiProperty({
    example: 'Paciente reporta mejoría tras contención inicial cara a cara',
  })
  @IsString()
  notasOverride: string;
}
