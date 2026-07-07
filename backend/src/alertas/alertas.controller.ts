import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { QueryAlertasDto } from './dto/query-alertas.dto';
import { AlertasService } from './alertas.service';

@ApiTags('alertas')
@ApiBearerAuth()
@Controller('alertas')
export class AlertasController {
  constructor(private readonly alertasService: AlertasService) {}

  @Roles(Role.ADMIN, Role.SUPERVISOR)
  @Get()
  findAll(@Query() query: QueryAlertasDto) {
    return this.alertasService.findAll(query);
  }

  @Roles(Role.ADMIN, Role.SUPERVISOR)
  @Patch(':id/atender')
  atender(@Param('id', ParseUUIDPipe) id: string) {
    return this.alertasService.atender(id);
  }
}
