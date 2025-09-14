import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function seedStatuses() {
    const statuses = [
        {
            name: 'Pending',
            description: 'Enrollment request is pending admin approval'
        },
        {
            name: 'Approved',
            description: 'Enrollment has been approved by admin'
        },
        {
            name: 'Rejected',
            description: 'Enrollment has been rejected by admin'
        }
    ];

    try {
        for (const status of statuses) {
            await prisma.enrollmentStatus.upsert({
                where: { name: status.name },
                update: status,
                create: status
            });
        }
        console.log('Enrollment statuses seeded successfully');
    } catch (error) {
        console.error('Error seeding statuses:', error);
    } finally {
        await prisma.$disconnect();
    }
}

seedStatuses(); 