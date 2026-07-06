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

  const passwordHash = await bcrypt.hash('Admin123!', SALT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@apppap.org' },
    update: {},
    create: {
      email: 'admin@apppap.org',
      passwordHash,
      role: 'ADMIN',
    },
  });

  console.log('Campamento listo:', campamento.nombre);
  console.log(
    'Usuario ADMIN de prueba listo:',
    admin.email,
    '(password: Admin123!)',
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
