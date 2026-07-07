import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg(process.env.DATABASE_URL as string);
const prisma = new PrismaClient({ adapter });

const SALT_ROUNDS = 10;

async function main() {
  const campamento = await prisma.campamento.upsert({
    where: { nombre: 'Campamento Principal' },
    update: {},
    create: { nombre: 'Campamento Principal' },
  });

  const adminPasswordHash = await bcrypt.hash('Admin123!', SALT_ROUNDS);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@apppap.org' },
    update: { passwordHash: adminPasswordHash, role: 'ADMIN', isActive: true },
    create: {
      email: 'admin@apppap.org',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });
  await prisma.psicologo.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      nombre: 'Ana Rodríguez (admin)',
      titulo: 'Coordinación',
      numeroPsicologo: 'ADM-001',
      cedula: 'V-00000003',
      especializacion: 'Coordinación de campamento',
      comision: 'Administración',
      campamentoId: campamento.id,
      userId: admin.id,
    },
  });

  const supervisorPasswordHash = await bcrypt.hash(
    'Supervisor123!',
    SALT_ROUNDS,
  );
  const supervisorUser = await prisma.user.upsert({
    where: { email: 'supervisor@apppap.org' },
    update: {
      passwordHash: supervisorPasswordHash,
      role: 'SUPERVISOR',
      isActive: true,
    },
    create: {
      email: 'supervisor@apppap.org',
      passwordHash: supervisorPasswordHash,
      role: 'SUPERVISOR',
    },
  });
  const supervisor = await prisma.psicologo.upsert({
    where: { userId: supervisorUser.id },
    update: {},
    create: {
      nombre: 'Ana Supervisora (prueba)',
      titulo: 'Lic. en Psicología',
      numeroPsicologo: 'SUP-001',
      cedula: 'V-00000001',
      especializacion: 'Supervisión clínica',
      comision: 'Coordinación de equipo',
      campamentoId: campamento.id,
      userId: supervisorUser.id,
    },
  });

  const psicologoPasswordHash = await bcrypt.hash('Psicologo123!', SALT_ROUNDS);
  const psicologoUser = await prisma.user.upsert({
    where: { email: 'psicologo@apppap.org' },
    update: {
      passwordHash: psicologoPasswordHash,
      role: 'PSICOLOGO',
      isActive: true,
    },
    create: {
      email: 'psicologo@apppap.org',
      passwordHash: psicologoPasswordHash,
      role: 'PSICOLOGO',
    },
  });
  await prisma.psicologo.upsert({
    where: { userId: psicologoUser.id },
    update: {},
    create: {
      nombre: 'Juan Psicólogo (prueba)',
      titulo: 'Lic. en Psicología',
      numeroPsicologo: 'PSI-001',
      cedula: 'V-00000002',
      especializacion: 'Psicología clínica',
      comision: 'Atención directa',
      campamentoId: campamento.id,
      supervisorId: supervisor.id,
      userId: psicologoUser.id,
    },
  });

  console.log('Campamento listo:', campamento.nombre);
  console.log('Usuarios de prueba listos:');
  console.log(' - ADMIN:', admin.email, '(password: Admin123!)');
  console.log(
    ' - SUPERVISOR:',
    supervisorUser.email,
    '(password: Supervisor123!)',
  );
  console.log(
    ' - PSICOLOGO:',
    psicologoUser.email,
    '(password: Psicologo123!)',
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
