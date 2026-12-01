/**
 * @file seed.ts
 * @description Database seeding script for the initial administrative account and (optionally) demo data.
 *
 * ÇALIŞTIRMA:
 *   Yerel geliştirme (localhost veritabanı):
 *     npx prisma db seed                                  -> admin@medisaha.com / admin123 (sadece yerel DB'de)
 *     SEED_DEMO_DATA=true npx prisma db seed              -> + demo kurum, çalışan, hasta, görev, finans verisi
 *
 *   Canlı / internete açık veritabanı (Neon vb.) — şifreler ZORUNLUDUR:
 *     SEED_ADMIN_PASSWORD='...' npx prisma db seed
 *     SEED_ADMIN_PASSWORD='...' SEED_DEMO_DATA=true SEED_DEMO_PASSWORD='...' npx prisma db seed
 *     (Windows PowerShell: $env:SEED_ADMIN_PASSWORD='...'; npx prisma db seed)
 *
 * GÜVENLİK: Uzak bir veritabanına, herkesçe bilinen varsayılan şifrelerle (admin123 / kurum123)
 * hesap açılmasını engellemek için bu script uzak DB'de şifre verilmeden çalışmayı reddeder.
 */

import { Patient, PrismaClient, RiskLevel, ServiceType, TaskStatus, TransactionType, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS } from '../src/api/common/constants/app.constants';

const prisma = new PrismaClient();

const DEMO_INSTITUTION_NAME = 'Örnek Demo Kurumu';
const DEMO_LICENSE_MONTHS = 12;

const isLocalDatabase = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(process.env.DATABASE_URL ?? '');
const seedDemoData = process.env.SEED_DEMO_DATA === 'true';

function resolvePassword(envName: string, localDefault: string): string {
    const fromEnv = process.env[envName];
    if (fromEnv) {
        return fromEnv;
    }
    if (isLocalDatabase) {
        console.warn(`⚠️  ${envName} verilmedi, yerel veritabanı için varsayılan şifre kullanılıyor.`);
        return localDefault;
    }
    console.error(
        `❌ ${envName} tanımlı değil. Uzak (canlı) bir veritabanına varsayılan şifreyle hesap açılamaz.\n` +
        `   Örnek: ${envName}='GucluBirSifre123' npx prisma db seed`,
    );
    process.exit(1);
}

async function seedAdmin() {
    const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@medisaha.com';
    const adminPassword = await bcrypt.hash(resolvePassword('SEED_ADMIN_PASSWORD', 'admin123'), BCRYPT_SALT_ROUNDS);

    const admin = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {}, // Mevcut admin'in şifresi yeniden çalıştırmada ezilmez
        create: {
            email: adminEmail,
            password: adminPassword,
            name: 'Sistem Yöneticisi',
            role: 'ADMIN',
            isActive: true,
        },
    });
    console.log('✅ Admin hazır:', admin.email);
}

async function seedDemo() {
    const demoPassword = resolvePassword('SEED_DEMO_PASSWORD', 'Demo1234');
    const hashedDemoPassword = await bcrypt.hash(demoPassword, BCRYPT_SALT_ROUNDS);

    // 1) Kurum + kurum yetkilisi
    let institution = await prisma.institution.findUnique({ where: { name: DEMO_INSTITUTION_NAME } });

    if (!institution) {
        const licenseExpiry = new Date();
        licenseExpiry.setMonth(licenseExpiry.getMonth() + DEMO_LICENSE_MONTHS);

        institution = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email: 'kurum@medisaha.com',
                    password: hashedDemoPassword,
                    name: 'Örnek Kurum Yetkilisi',
                    role: 'INSTITUTION',
                    isActive: true,
                },
            });

            return tx.institution.create({
                data: {
                    name: DEMO_INSTITUTION_NAME,
                    managerName: 'Örnek Kurum Yetkilisi',
                    phone: '05550000000',
                    address: 'Demo adres, test amaçlı kayıt',
                    city: 'Adana',
                    district: 'Seyhan',
                    licenseExpiresAt: licenseExpiry,
                    licenseFee: 0,
                    users: { connect: { id: user.id } },
                },
            });
        });
        console.log('✅ Demo kurum oluşturuldu: kurum@medisaha.com');
    } else {
        console.log('ℹ️  Demo kurum zaten mevcut, atlanıyor.');
    }

    // 2) Çalışanlar (2 adet)
    const employeeSeeds = [
        { email: 'calisan1@medisaha.com', name: 'Ahmet Kara', phone: '05321112233', identityNo: '10000000146', title: 'Saha Hemşiresi' },
        { email: 'calisan2@medisaha.com', name: 'Zeynep Aydın', phone: '05334445566', identityNo: '10000000248', title: 'Fizyoterapist' },
    ];

    // Çalışanlar ayrı bir model değil, role: EMPLOYEE olan User kayıtlarıdır.
    const employees: User[] = [];
    for (const e of employeeSeeds) {
        const employee = await prisma.user.upsert({
            where: { email: e.email },
            update: {},
            create: { ...e, password: hashedDemoPassword, role: 'EMPLOYEE', isActive: true, institutionId: institution.id },
        });
        employees.push(employee);
    }
    console.log('✅ Demo çalışanlar hazır:', employees.map((e) => e.email).join(', '));

    // 3) Hastalar (3 adet, farklı risk seviyeleri). T.C. no benzersiz olduğundan upsert kullanılır.
    const patientSeeds = [
        {
            name: 'Mehmet Yılmaz', phone: '05301234567', identityNo: '12345678901',
            address: 'Çukurova Mah. Atatürk Cad. No:12 Seyhan/Adana',
            description: 'Diyabetik hasta, serum ihtiyacı', riskLevel: RiskLevel.SAFE,
        },
        {
            name: 'Ayşe Demir', phone: '05312345678', identityNo: '23456789012',
            address: 'Yüreğir Mah. Hastane Cad. No:8 Yüreğir/Adana',
            description: 'Yaşlı hasta, düzenli pansuman', riskLevel: RiskLevel.CAUTION,
            riskNote: 'Evde köpek var, ziyaret öncesi aileyi arayın.',
        },
        {
            name: 'Hasan Kaya', phone: '05323456789', identityNo: '34567890123',
            address: 'Seyhan Mah. Cumhuriyet Sok. No:5 Seyhan/Adana',
            description: 'Psikiyatrik takip altında, kateter bakımı', riskLevel: RiskLevel.HIGH_RISK,
            riskNote: 'Ajitasyon öyküsü var. Tek başına ziyaret etmeyin, kurumu bilgilendirin.',
        },
    ];

    const patients: Patient[] = [];
    for (const p of patientSeeds) {
        const patient = await prisma.patient.upsert({
            where: { identityNo: p.identityNo },
            update: {},
            create: { ...p, institutionId: institution.id },
        });
        patients.push(patient);
    }
    console.log('✅ Demo hastalar hazır:', patients.length);

    // 4) Görevler: sadece kurumda hiç görev yoksa (tekrar çalıştırmada çoğalmasın)
    const taskCount = await prisma.task.count({ where: { institutionId: institution.id } });
    if (taskCount === 0) {
        const day = (offset: number) => {
            const d = new Date();
            d.setUTCHours(0, 0, 0, 0);
            d.setUTCDate(d.getUTCDate() + offset);
            return d;
        };
        const [mehmet, ayse, hasan] = patients;
        const [ahmet, zeynep] = employees;

        await prisma.task.createMany({
            data: [
                { institutionId: institution.id, patientId: mehmet.id, date: day(1), time: '10:00', serviceType: ServiceType.SERUM, description: 'Sabah serum takılması', status: TaskStatus.PENDING },
                { institutionId: institution.id, patientId: ayse.id, employeeId: ahmet.id, date: day(0), time: '14:30', serviceType: ServiceType.WOUND_CARE, description: 'Bacak yarası pansumanı', status: TaskStatus.PENDING },
                { institutionId: institution.id, patientId: hasan.id, employeeId: ahmet.id, date: day(0), time: '16:00', serviceType: ServiceType.CATHETER, description: 'Foley kateter değişimi', status: TaskStatus.IN_PROGRESS },
                { institutionId: institution.id, patientId: mehmet.id, employeeId: ahmet.id, date: day(-1), time: '09:00', serviceType: ServiceType.SERUM, description: 'Serum takıldı, hasta stabil', status: TaskStatus.COMPLETED, completedAt: day(-1) },
                { institutionId: institution.id, patientId: ayse.id, employeeId: zeynep.id, date: day(-2), time: '11:30', serviceType: ServiceType.PHYSIOTHERAPY, description: 'Diz egzersiz seansı', status: TaskStatus.COMPLETED, completedAt: day(-2) },
            ],
        });
        console.log('✅ Demo görevler oluşturuldu: 5');
    } else {
        console.log('ℹ️  Demo kurumda görev var, görev seed\'i atlanıyor.');
    }

    // 5) Finans: sadece kayıt yoksa
    const txCount = await prisma.transaction.count({ where: { institutionId: institution.id } });
    if (txCount === 0) {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        await prisma.transaction.createMany({
            data: [
                { institutionId: institution.id, title: 'Evde serum hizmeti ücreti', amount: 1500, type: TransactionType.INCOME, date: today },
                { institutionId: institution.id, title: 'Sarf malzeme alımı', amount: 450, type: TransactionType.EXPENSE, date: today },
            ],
        });
        console.log('✅ Demo finans kayıtları oluşturuldu: 2');
    }
}

async function main() {
    console.log('🌱 Seed başlatılıyor...');
    await seedAdmin();

    if (seedDemoData) {
        await seedDemo();
    } else {
        console.log('ℹ️  Demo verisi atlandı. Eklemek için SEED_DEMO_DATA=true kullanın.');
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
