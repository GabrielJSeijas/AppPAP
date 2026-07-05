import { ApiProperty } from '@nestjs/swagger';
import { TipoCuestionario } from '@prisma/client';
import { IsEnum, IsObject } from 'class-validator';

export class CreateTriajeDto {
  @ApiProperty({ enum: TipoCuestionario, example: TipoCuestionario.ADULTOS })
  @IsEnum(TipoCuestionario)
  tipo: TipoCuestionario;

  @ApiProperty({
    description:
      'Respuestas del cuestionario. La estructura depende de "tipo" (ver CONTRATO_API_Y_PANTALLAS.md). El backend valida la forma exacta antes de calcular el resultado.',
    type: 'object',
    additionalProperties: true,
  })
  @IsObject()
  respuestas: Record<string, unknown>;
}
