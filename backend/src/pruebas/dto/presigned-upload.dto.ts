import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export const MAX_PRUEBA_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export class PresignedUploadDto {
  @ApiProperty({ example: 'test-htp.pdf' })
  @IsString()
  @IsNotEmpty()
  filename: string;

  @ApiProperty({ example: 'application/pdf' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty({ example: 245_000 })
  @IsInt()
  @Min(1)
  @Max(MAX_PRUEBA_SIZE_BYTES)
  sizeBytes: number;
}
