import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password', 10);
  await prisma.user.upsert({
    where: { email: 'admin@skylark.com' },
    update: {},
    create: {
      email: 'admin@skylark.com',
      password,
      name: 'Admin'
    }
  });

  await prisma.camera.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Sample Camera 1',
      rtspUrl: null,
      location: 'Test Lab',
      enabled: false
    }
  });

  console.log('Seeded user: admin@skylark.com / password');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
