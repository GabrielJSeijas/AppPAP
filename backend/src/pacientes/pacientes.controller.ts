import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { QueryPacientesDto } from './dto/query-pacientes.dto';
import { UpdatePacienteDto } from './dto/update-paciente.dto';
import { PacientesService } from './pacientes.service';

@ApiTags('pacientes')
@ApiBearerAuth()
@Controller('pacientes')
export class PacientesController {
  constructor(private readonly pacientesService: PacientesService) {}

  @Post()
  create(
    @Body() dto: CreatePacienteDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.pacientesService.create(dto, user);
  }

  @Get()
  findAll(
    @Query() query: QueryPacientesDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.pacientesService.findAll(query, user);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.pacientesService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePacienteDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.pacientesService.update(id, dto, user);
  }
}
