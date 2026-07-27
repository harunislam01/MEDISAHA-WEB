import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seed başlatılıyor...');

    // İlk admin kullanıcısı
    const adminPassword = await bcrypt.hash('admin123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin@medisaha.com' },
        update: {},
        create: {
            email: 'admin@medisaha.com',
            password: adminPassword,
            name: 'Sistem Yöneticisi',
            role: 'ADMIN',
            isActive: true
        },
    });

    console.log('✅ Admin oluşturuldu:', admin.email);

    // Örnek kurum (test için)
    const institutionPassword = await bcrypt.hash('kurum123', 10);

    const institution = await prisma.user.upsert({
        where: { email: 'kurum@medisaha.com' },
        update: {},
        create: {
            email: 'kurum@medisaha.com',
            password: institutionPassword,
            name: 'Örnek Kurum Yetkilisi',
            role: 'INSTITUTION',
            isActive: true
        },
    });

    console.log('✅ Örnek kurum oluşturuldu:', institution.email);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });