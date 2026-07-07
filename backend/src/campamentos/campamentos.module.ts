import { Module } from '@nestjs/common';
import { CampamentosController } from './campamentos.controller';
import { CampamentosService } from './campamentos.service';

@Module({
  controllers: [CampamentosController],
  providers: [CampamentosService],
})
export class CampamentosModule {}
