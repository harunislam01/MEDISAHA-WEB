# MediSaha Backend (NestJS + Prisma + PostgreSQL)

## Yerel çalıştırma
```bash
cp .env.example .env        # değerleri doldurun
npm install
npx prisma migrate deploy   # tabloları oluşturur
SEED_DEMO_DATA=true npx prisma db seed   # (yerel DB) admin + demo veri
npm run start:dev           # http://localhost:3000/api/health
```
Testler: `npm test`

## Canlıya alma
Adımlar için kök dizindeki `DEPLOY.md` dosyasına bakın.

## Güvenlik notları
- `.env` dosyası asla git'e eklenmez; örnek için `.env.example`.
- `JWT_SECRET` production'da en az 32 karakter olmalıdır.
- `CORS_ALLOWED_ORIGINS` içinde `*` kullanılamaz.
- Seed betiği, uzak veritabanında `SEED_ADMIN_PASSWORD` verilmeden çalışmaz.
