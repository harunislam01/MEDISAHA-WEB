/*
  Bu migration şunları yapar:

  1) Önceki migration'larda HİÇ bulunmayan (şemada olup veritabanında olmayan) kullanıcı
     sütunlarını ekler: mesai takibi (isOnShift, shiftStartedAt) ve canlı konum
     (lastLatitude, lastLongitude, lastLocationAt). Bunlar olmadan "prisma migrate deploy"
     ile kurulan temiz bir veritabanında giriş yapılamaz (Prisma users tablosunu okurken hata verir).
  2) Rehber 5.1: tasks.serviceType (ServiceType enum)
  3) Rehber 5.2: patients.riskLevel / patients.riskNote (RiskLevel enum)
  4) Çalışan silinince görev geçmişinin silinmemesi için tasks.employeeId FK'sini SET NULL yapar.
  5) Performans indeksleri.

  Tüm adımlar IF NOT EXISTS / duplicate_object korumalıdır; bu sayede veritabanı daha önce
  "prisma db push" ile oluşturulmuş olsa bile hata vermeden çalışır.
*/

-- 1) users: mesai + konum alanları
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "isOnShift" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "shiftStartedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "lastLatitude" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "lastLongitude" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "lastLocationAt" TIMESTAMP(3);

-- 2) ServiceType enum + tasks.serviceType
DO $$ BEGIN
  CREATE TYPE "ServiceType" AS ENUM ('SERUM', 'WOUND_CARE', 'PHYSIOTHERAPY', 'INJECTION', 'BLOOD_DRAW', 'CATHETER', 'OTHER');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "tasks" ADD COLUMN IF NOT EXISTS "serviceType" "ServiceType" NOT NULL DEFAULT 'OTHER';

-- 3) RiskLevel enum + patients.riskLevel / riskNote
DO $$ BEGIN
  CREATE TYPE "RiskLevel" AS ENUM ('SAFE', 'CAUTION', 'HIGH_RISK');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "patients"
  ADD COLUMN IF NOT EXISTS "riskLevel" "RiskLevel" NOT NULL DEFAULT 'SAFE',
  ADD COLUMN IF NOT EXISTS "riskNote" TEXT;

-- 4) Çalışan silinince görevler silinmesin, sadece atamasız kalsın
ALTER TABLE "tasks" DROP CONSTRAINT IF EXISTS "tasks_employeeId_fkey";
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_employeeId_fkey"
  FOREIGN KEY ("employeeId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 5) İndeksler
CREATE INDEX IF NOT EXISTS "users_institutionId_idx" ON "users"("institutionId");
CREATE INDEX IF NOT EXISTS "patients_institutionId_idx" ON "patients"("institutionId");
CREATE INDEX IF NOT EXISTS "tasks_institutionId_date_idx" ON "tasks"("institutionId", "date");
CREATE INDEX IF NOT EXISTS "tasks_employeeId_idx" ON "tasks"("employeeId");
CREATE INDEX IF NOT EXISTS "tasks_patientId_idx" ON "tasks"("patientId");
CREATE INDEX IF NOT EXISTS "transactions_institutionId_date_idx" ON "transactions"("institutionId", "date");
