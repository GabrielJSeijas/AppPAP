import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateRolePsicologoDto {
  @ApiProperty({ enum: Role, example: Role.SUPERVISOR })
  @IsEnum(Role)
  role: Role;
}
