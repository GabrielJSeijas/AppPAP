import { PartialType } from '@nestjs/swagger';
import { CreateCampamentoDto } from './create-campamento.dto';

export class UpdateCampamentoDto extends PartialType(CreateCampamentoDto) {}
