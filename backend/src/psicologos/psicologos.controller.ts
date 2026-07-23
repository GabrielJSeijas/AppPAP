import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CreatePsicologoDto } from './dto/create-psicologo.dto';
import { UpdateEstadoPsicologoDto } from './dto/update-estado-psicologo.dto';
import { UpdatePsicologoDto } from './dto/update-psicologo.dto';
import { UpdateRolePsicologoDto } from './dto/update-role-psicologo.dto';
import { PsicologosService } from './psicologos.service';

@ApiTags('psicologos')
@ApiBearerAuth()
@Controller('psicologos')
export class PsicologosController {
  constructor(private readonly psicologosService: PsicologosService) {}

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreatePsicologoDto) {
    return this.psicologosService.create(dto);
  }

  @Roles(Role.ADMIN, Role.SUPERVISOR, Role.PSICOLOGO)
  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.psicologosService.findAll(user);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.psicologosService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePsicologoDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.psicologosService.update(id, dto, user);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/role')
  changeRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRolePsicologoDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.psicologosService.changeRole(id, dto, user);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/estado')
  setActive(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEstadoPsicologoDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.psicologosService.setActive(id, dto, user);
  }
}
