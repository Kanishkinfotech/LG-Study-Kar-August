import { PrismaClient } from '@prisma/client';
import { INITIAL_ROLES } from '../src/seedData';

const prisma = new PrismaClient();

export async function main() {
  console.log('Seeding initial system roles...');

  for (const roleData of INITIAL_ROLES) {
    const role = await prisma.role.upsert({
      where: { name: roleData.name },
      update: { description: roleData.description },
      create: roleData,
    });
    console.log(`- Seeded role: ${role.name}`);
  }

  console.log('Seeding completed successfully.');
}

if (require.main === module) {
  main()
    .catch((e) => {
      console.error('Seeding error:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
