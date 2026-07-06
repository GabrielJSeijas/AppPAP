import { Module } from '@nestjs/common';
import { PacientesTriajesController } from './pacientes-triajes.controller';
import { TriajesController } from './triajes.controller';
import { TriajesService } from './triajes.service';

@Module({
  controllers: [PacientesTriajesController, TriajesController],
  providers: [TriajesService],
})
export class TriajesModule {}
