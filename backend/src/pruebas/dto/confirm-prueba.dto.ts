import { ApiProperty } from '@nestjs/swagger';
import { TipoArchivo } from '@prisma/client';
import { IsEnum, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class ConfirmPruebaDto {
  @ApiProperty({ example: 'Test HTP (Casa-Árbol-Persona)' })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({ enum: TipoArchivo })
  @IsEnum(TipoArchivo)
  tipo: TipoArchivo;

  @ApiProperty({ description: 'Key devuelta por presigned-upload' })
  @IsString()
  @IsNotEmpty()
  storageKey: string;

  @ApiProperty({ example: 'application/pdf' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty({ example: 245_000 })
  @IsInt()
  @Min(1)
  sizeBytes: number;
}
