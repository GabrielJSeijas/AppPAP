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
import { Roles } from '../auth/decorators/roles.decorator';
import { CampamentosService } from './campamentos.service';
import { CreateCampamentoDto } from './dto/create-campamento.dto';
import { UpdateCampamentoDto } from './dto/update-campamento.dto';

@ApiTags('campamentos')
@ApiBearerAuth()
@Controller('campamentos')
export class CampamentosController {
  constructor(private readonly campamentosService: CampamentosService) {}

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreateCampamentoDto) {
    return this.campamentosService.create(dto);
  }

  @Roles(Role.ADMIN)
  @Get()
  findAll() {
    return this.campamentosService.findAll();
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCampamentoDto,
  ) {
    return this.campamentosService.update(id, dto);
  }
}
