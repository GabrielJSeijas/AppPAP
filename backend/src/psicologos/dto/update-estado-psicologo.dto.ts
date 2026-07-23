import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateEstadoPsicologoDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  isActive: boolean;
}
