import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { CampamentosService } from './campamentos.service';

@ApiTags('campamentos')
@ApiBearerAuth()
@Controller('campamentos')
export class CampamentosController {
  constructor(private readonly campamentosService: CampamentosService) {}

  @Roles(Role.ADMIN)
  @Get()
  findAll() {
    return this.campamentosService.findAll();
  }
}
