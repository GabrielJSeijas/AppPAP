import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AlertasModule } from './alertas/alertas.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { CampamentosModule } from './campamentos/campamentos.module';
import { CatalogosModule } from './catalogos/catalogos.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { PacientesModule } from './pacientes/pacientes.module';
import { PrismaModule } from './prisma/prisma.module';
import { PruebasModule } from './pruebas/pruebas.module';
import { PsicologosModule } from './psicologos/psicologos.module';
import { TriajesModule } from './triajes/triajes.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    AuditModule,
    CampamentosModule,
    CatalogosModule,
    PsicologosModule,
    PacientesModule,
    TriajesModule,
    AlertasModule,
    DashboardModule,
    PruebasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
