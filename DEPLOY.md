# MediSaha — Canlıya Alma Rehberi (Neon + Railway + Vercel)

## 0. Önce güvenlik
Eski `backend/.env` içindeki Supabase şifresi ve JWT_SECRET paylaşıldı; **ikisini de değiştirin**
(yeni JWT: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).

> **Not (KVKK):** Neon/Railway/Vercel yurt dışı sunuculu servislerdir. Gerçek hasta verisi girmeden önce
> veri barındırma yerini ve KVKK m.9 uyumunu bir avukatla netleştirin. Demo ve pilotta sahte veri kullanın.

## 1. Neon (veritabanı)
Proje oluştur → **Direct** (pooler olmayan) bağlantı adresini kopyala (`...?sslmode=require`).

## 2. Migration + seed (kendi bilgisayarından, backend klasöründe)
```bash
cp .env.example .env     # DATABASE_URL'e Neon adresini, JWT_SECRET'a yeni anahtarı yaz
npm install
npx prisma migrate deploy
# Sunum için demo veriyle (PowerShell: $env:DEĞİŞKEN='...' şeklinde tanımlayın):
SEED_ADMIN_PASSWORD='GucluAdmin123' SEED_DEMO_DATA=true SEED_DEMO_PASSWORD='Demo12345' npx prisma db seed
```
Demo hesaplar: `admin@medisaha.com`, `kurum@medisaha.com`, `calisan1@medisaha.com`, `calisan2@medisaha.com`
(şifreler yukarıda verdikleriniz). Gerçek müşteri ortamında `SEED_DEMO_DATA` kullanmayın.

## 3. Railway (backend)
GitHub reposu → **Root Directory: `backend`**. `railway.json` build/start/healthcheck ayarlarını getirir
(start: `prisma migrate deploy && node dist/src/main`). Variables:
```
DATABASE_URL=<Neon>   JWT_SECRET=<32+ karakter>   CORS_ALLOWED_ORIGINS=https://<vercel-adresi>
```
Kontrol: `https://<railway-adresi>/api/health` → `{"status":"ok"}`.
(`CORS_ALLOWED_ORIGINS` için `*` kabul edilmez; Vercel adresini aldıktan sonra girin.)

## 4. Vercel (frontend)
Root Directory: `frontend`. Environment Variable: `VITE_API_URL=https://<railway-adresi>/api`.
`vercel.json` sayfa yenilemede 404'ü önler. Deploy sonrası Railway'deki CORS değişkenini Vercel adresiyle güncelleyin.

## 5. Kontrol listesi
/login açılıyor · admin girişi · kurum ekleme · kurumla çalışan/hasta ekleme · görev (hizmet türü seçerek) oluşturup atama ·
çalışan girişinde görev, risk uyarısı ve ekipman listesi · mesaiye başlarken KVKK onayı.
