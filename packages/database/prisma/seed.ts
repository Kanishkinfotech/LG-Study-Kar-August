import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { INITIAL_ROLES, INITIAL_PERMISSIONS, ROLE_PERMISSION_MAPPINGS } from '../src/seedData';

const prisma = new PrismaClient();

export async function main() {
  console.log('Seeding initial system roles and permissions...');

  // 1. Seed Roles
  const roleMap = new Map<string, string>();
  for (const roleData of INITIAL_ROLES) {
    const role = await prisma.role.upsert({
      where: { name: roleData.name },
      update: { description: roleData.description },
      create: roleData,
    });
    roleMap.set(role.name, role.id);
    console.log(`- Seeded role: ${role.name}`);
  }

  // 2. Seed Permissions
  const permissionMap = new Map<string, string>();
  for (const permData of INITIAL_PERMISSIONS) {
    const permission = await prisma.permission.upsert({
      where: { code: permData.code },
      update: { name: permData.name, description: permData.description },
      create: permData,
    });
    permissionMap.set(permission.code, permission.id);
  }
  console.log(`- Seeded ${INITIAL_PERMISSIONS.length} granular system permissions.`);

  // 3. Map Permissions to Roles
  for (const [roleName, permCodes] of Object.entries(ROLE_PERMISSION_MAPPINGS)) {
    const roleId = roleMap.get(roleName);
    if (!roleId) continue;

    for (const code of permCodes) {
      const permissionId = permissionMap.get(code);
      if (!permissionId) continue;

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId, permissionId },
        },
        update: {},
        create: { roleId, permissionId },
      });
    }
  }
  console.log('- Seeded role-permission mappings successfully.');

  // 4. Seed Bootstrap Super Admin Account
  const bootstrapEmail = process.env.BOOTSTRAP_ADMIN_EMAIL || 'admin@studykarnataka.gov.in';
  const bootstrapPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD || 'Admin@StudyKar2026';
  const bootstrapName = process.env.BOOTSTRAP_ADMIN_NAME || 'System Super Admin';

  const passwordHash = await bcrypt.hash(bootstrapPassword, 10);
  const superAdminRole = roleMap.get('Super Admin');

  const adminUser = await prisma.adminUser.upsert({
    where: { email: bootstrapEmail },
    update: {
      fullName: bootstrapName,
    },
    create: {
      email: bootstrapEmail,
      fullName: bootstrapName,
      passwordHash,
      accountStatus: 'ACTIVE',
    },
  });

  if (superAdminRole) {
    await prisma.adminRole.upsert({
      where: {
        adminUserId_roleId: { adminUserId: adminUser.id, roleId: superAdminRole },
      },
      update: {},
      create: { adminUserId: adminUser.id, roleId: superAdminRole },
    });
  }
  console.log(`- Seeded Bootstrap Super Admin: ${bootstrapEmail}`);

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
