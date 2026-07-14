import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateCampamentoDto {
  @ApiProperty({ example: 'Campamento Norte' })
  @IsString()
  nombre: string;

  @ApiPropertyOptional({ example: 'Sector 4' })
  @IsOptional()
  @IsString()
  sector?: string;
}
