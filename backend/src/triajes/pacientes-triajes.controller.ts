import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuditLog } from '../audit/decorators/audit-log.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CreateTriajeDto } from './dto/create-triaje.dto';
import { TriajesService } from './triajes.service';

@ApiTags('triajes')
@ApiBearerAuth()
@Controller('pacientes/:pacienteId/triajes')
export class PacientesTriajesController {
  constructor(private readonly triajesService: TriajesService) {}

  @AuditLog('CREATE_TRIAJE', 'Triaje')
  @Post()
  create(
    @Param('pacienteId', ParseUUIDPipe) pacienteId: string,
    @Body() dto: CreateTriajeDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.triajesService.create(pacienteId, dto, user);
  }

  @Get()
  findAll(
    @Param('pacienteId', ParseUUIDPipe) pacienteId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.triajesService.findAllForPaciente(pacienteId, user);
  }
}
