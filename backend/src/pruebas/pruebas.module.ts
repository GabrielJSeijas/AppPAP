import { Module } from '@nestjs/common';
import { PacientesPruebasController } from './pacientes-pruebas.controller';
import { PruebasController } from './pruebas.controller';
import { PruebasService } from './pruebas.service';
import { R2Service } from './r2.service';

@Module({
  controllers: [PacientesPruebasController, PruebasController],
  providers: [PruebasService, R2Service],
})
export class PruebasModule {}
