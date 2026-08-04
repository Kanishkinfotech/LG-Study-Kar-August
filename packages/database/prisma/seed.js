"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INITIAL_ROLES = void 0;
exports.main = main;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
exports.INITIAL_ROLES = [
    {
        name: 'Super Admin',
        description: 'Full administrative access across all system resources and team configurations.',
    },
    {
        name: 'Content Manager',
        description: 'Management access for Study Materials, MCQ Library, Current Affairs, and Quick Revision.',
    },
    {
        name: 'Content Reviewer',
        description: 'Review and approval access for submitted study materials and MCQs.',
    },
    {
        name: 'Support Executive',
        description: 'Customer support, student inquiry resolution, and subscription management support.',
    },
];
async function main() {
    console.log('Seeding initial system roles...');
    for (const roleData of exports.INITIAL_ROLES) {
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
//# sourceMappingURL=seed.js.map