// packages/database/prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Bắt đầu dọn dẹp và seed dữ liệu...');

    // 1. Dọn dẹp dữ liệu cũ (để mỗi lần chạy seed không bị lặp data)
    await prisma.dailySession.deleteMany();
    await prisma.child.deleteMany();
    await prisma.user.deleteMany();

    // 2. Tạo dữ liệu mới (Sử dụng Nested Writes của Prisma cực kỳ tiện lợi)
    const parent1 = await prisma.user.create({
        data: {
            email: 'phuhuynh1@example.com',
            name: 'Nguyễn Phụ Huynh',
            role: 'parent',
            // Prisma cho phép tạo luôn data bảng con (children) 
            children: {
                create: [
                    {
                        name: 'Bé Na',
                        grade: 1,
                        streakDays: 3,
                        // Tạo luôn data bảng cháu (daily_sessions)
                        dailySessions: {
                            create: [
                                { durationSec: 600, completed: true },
                                { durationSec: 300, completed: false },
                            ],
                        },
                    },
                    {
                        name: 'Bé Tí',
                        grade: 4,
                        streakDays: 0,
                    },
                ],
            },
        },
    });

    console.log('Đã tạo thành công dữ liệu mẫu!');
    console.dir(parent1, { depth: null });
}

main()
    .catch((e) => {
        console.error('Lỗi khi seed dữ liệu:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });