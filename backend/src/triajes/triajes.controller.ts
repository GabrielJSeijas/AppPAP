import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuditLog } from '../audit/decorators/audit-log.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { OverrideTriajeDto } from './dto/override-triaje.dto';
import { TriajesService } from './triajes.service';

@ApiTags('triajes')
@ApiBearerAuth()
@Controller('triajes')
export class TriajesController {
  constructor(private readonly triajesService: TriajesService) {}

  @AuditLog('VIEW_TRIAJE', 'Triaje')
  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.triajesService.findOne(id, user);
  }

  @AuditLog('OVERRIDE_TRIAJE', 'Triaje')
  @Patch(':id/override')
  override(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: OverrideTriajeDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.triajesService.override(id, dto, user);
  }
}
