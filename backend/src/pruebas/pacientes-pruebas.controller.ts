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
import { ConfirmPruebaDto } from './dto/confirm-prueba.dto';
import { PresignedUploadDto } from './dto/presigned-upload.dto';
import { PruebasService } from './pruebas.service';

@ApiTags('pruebas')
@ApiBearerAuth()
@Controller('pacientes/:pacienteId/pruebas')
export class PacientesPruebasController {
  constructor(private readonly pruebasService: PruebasService) {}

  @Post('presigned-upload')
  createPresignedUpload(
    @Param('pacienteId', ParseUUIDPipe) pacienteId: string,
    @Body() dto: PresignedUploadDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.pruebasService.createPresignedUpload(pacienteId, dto, user);
  }

  @AuditLog('CREATE_PRUEBA', 'PruebaProyectiva')
  @Post()
  create(
    @Param('pacienteId', ParseUUIDPipe) pacienteId: string,
    @Body() dto: ConfirmPruebaDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.pruebasService.create(pacienteId, dto, user);
  }

  @Get()
  findAll(
    @Param('pacienteId', ParseUUIDPipe) pacienteId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.pruebasService.findAllForPaciente(pacienteId, user);
  }
}
