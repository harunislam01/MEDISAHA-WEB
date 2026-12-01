<div align="center">

<img src="frontend/public/logo.png" alt="MediSaha Logo" width="140" />

# MediSaha

**Evde sağlık hizmeti veren kurumlar için saha operasyon yönetim platformu**

Hasta, saha personeli, görev, finans ve lisans süreçlerini tek bir çok kiracılı (multi-tenant) sistemde toplar.

![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-Full--Stack-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)

</div>

---

## 📌 Proje Hakkında

Evde sağlık hizmeti sunan kurumlar (serum, pansuman, enjeksiyon, kan alma, fizik tedavi vb.) sahadaki personelini genellikle telefon ve kâğıt üzerinden yönetir. **MediSaha** bu süreci dijitalleştirir:

- Kurum; hastalarını, çalışanlarını ve görevlerini yönetir, finansal durumunu izler.
- Saha çalışanı; kendisine atanan görevleri görür, ziyaret öncesi ekipman listesini ve hasta risk uyarısını inceler, mesaisini ve kazancını takip eder.
- Sistem yöneticisi (admin); kurumları ve **lisans sürelerini** yönetir, süresi dolan kurumun erişimini otomatik keser.

Proje, tam yığın (full-stack) bir uygulama olarak **rol tabanlı yetkilendirme, kurumlar arası veri izolasyonu, denetim kaydı (audit log) ve KVKK odaklı konum onayı** gibi gerçek dünya gereksinimleri gözetilerek geliştirilmiştir.

> ⚠️ **Not:** Proje demo/pilot amaçlıdır. Gerçek hasta verisi girilmeden önce KVKK ve veri barındırma yeri konusunda hukuki danışmanlık alınmalıdır.

<!-- Canlı demo yayındaysa aşağıdaki satırı açın:
🔗 **Canlı Demo:** https://medisaha.vercel.app
-->

---

## ✨ Özellikler

### 👑 Admin Paneli
- Kurum oluşturma, düzenleme, pasife alma ve silme
- **Lisans yönetimi:** süre bazlı lisans, yenileme (ay + ücret) ve ödeme geçmişi
- Kurum hesabı ve kurum yetkilisi kullanıcısı tek işlemde (transaction) oluşturulur

### 🏥 Kurum Paneli
- **Genel durum:** çalışan, hasta ve görev istatistikleri
- **Çalışan yönetimi:** ekleme, düzenleme, aktif/pasif yapma, kurumu olmayan çalışanı kuruma atama, çalışan detay ekranı
- **Hasta yönetimi:** hasta kaydı, detay sayfası ve **risk seviyesi** (`Güvenli` / `Dikkat` / `Yüksek Risk`) ile risk notu
- **Görev takibi:** hizmet türü seçerek görev oluşturma ve çalışana atama
- **Finans yönetimi:** gelir/gider işlemleri ve net bakiye özeti
- **Canlı harita:** mesaideki saha personelinin son konumu (Leaflet / OpenStreetMap)

### 🧑‍⚕️ Çalışan (Saha) Portalı
- Kendisine atanan görevler ve durum güncelleme (Bekliyor → İşlemde → Tamamlandı)
- Hizmet türüne göre **ziyaret öncesi ekipman kontrol listesi**
- Hasta için **risk uyarısı**
- Mesai başlat / bitir (**en az 4 saat** sahada kalma kuralı)
- Mesai sırasında ~3 dakikada bir otomatik konum paylaşımı — **KVKK açık rıza penceresi** ile
- Hizmet türüne göre hakediş (komisyon) ve kazanç ekranı
- Profil yönetimi

### 🔐 Güvenlik ve Uyumluluk
| Konu | Uygulama |
|---|---|
| Kimlik doğrulama | JWT (Bearer) + bcrypt ile şifre özetleme |
| Yetkilendirme | `AuthGuard` + `RolesGuard` ile rol tabanlı erişim (RBAC) |
| Veri izolasyonu | Tüm sorgular çağıranın `institutionId` değerine kısıtlıdır; başka kurumun hasta/çalışan/görevine erişilemez |
| Canlı hesap kontrolü | Token geçerli olsa bile her istekte hesap, kurum aktifliği ve **lisans süresi** veritabanından kontrol edilir |
| Brute-force koruması | Login uç noktasında dakikada 5 deneme, genel limit dakikada 20 (`@nestjs/throttler`) |
| Kullanıcı numaralandırma | Kullanıcı bulunamasa bile sahte bcrypt karşılaştırması ile yanıt süresi eşitlenir |
| HTTP güvenliği | `helmet`, joker (`*`) kabul etmeyen CORS beyaz listesi |
| Girdi doğrulama | `class-validator` ile `whitelist` + `forbidNonWhitelisted` |
| Hata yönetimi | Global exception filter; iç hata detayları istemciye sızmaz |
| Denetim kaydı | `AuditLog` tablosu (giriş başarılı/başarısız/engellenen, lisans yenileme vb.) — yalnızca ekleme yapılır |
| KVKK | Konum paylaşımı için çalışandan açık onay alınır |

---

## 🛠️ Teknoloji Yığını

**Backend**
- [NestJS 11](https://nestjs.com/) (TypeScript), Passport / JWT
- [Prisma ORM 5](https://www.prisma.io/) + PostgreSQL
- class-validator / class-transformer, Helmet, Throttler
- Jest ile birim testleri

**Frontend**
- React 19 + TypeScript + [Vite](https://vitejs.dev/)
- Tailwind CSS 4
- Redux Toolkit (oturum yönetimi), TanStack Query (sunucu durumu)
- React Hook Form + Zod (form ve şema doğrulama)
- React Router 7, Axios, Leaflet / React-Leaflet, react-hot-toast

**Altyapı**
- Veritabanı: **Neon** (PostgreSQL) · Backend: **Railway** · Frontend: **Vercel**

---

## 🏗️ Mimari

Backend, katmanlı ve modüler bir yapıda geliştirilmiştir: **Controller → Service → Repository**.

```
┌──────────────────────┐        HTTPS / JSON         ┌───────────────────────────┐
│  React (Vite) SPA    │ ─────────────────────────▶  │  NestJS REST API (/api)   │
│  Redux + React Query │ ◀─────────────────────────  │  Guards · DTO · Filters   │
└──────────────────────┘                              └─────────────┬─────────────┘
                                                                    │ Prisma
                                                      ┌─────────────▼─────────────┐
                                                      │   PostgreSQL (Neon)       │
                                                      └───────────────────────────┘
```

### Roller

| Rol | Erişim |
|---|---|
| `ADMIN` | Kurum ve lisans yönetimi |
| `INSTITUTION` | Kendi kurumunun çalışan, hasta, görev ve finans yönetimi |
| `EMPLOYEE` | Kendi görevleri, mesai, profil ve kazanç |

> `PATIENT` rolü veri modelinde tanımlıdır; hasta portalı gelecek geliştirmeler arasındadır.

### Veri Modeli

`User` · `Institution` · `Patient` · `Task` · `Transaction` · `LicensePayment` · `AuditLog`

```
Institution ──< User (kurum yetkilisi / çalışan)
Institution ──< Patient ──< Task >── User (çalışan)
Institution ──< Transaction
Institution ──< LicensePayment
```

Görev hizmet türleri: `SERUM`, `WOUND_CARE`, `PHYSIOTHERAPY`, `INJECTION`, `BLOOD_DRAW`, `CATHETER`, `OTHER`

---

## 📂 Proje Yapısı

```
medisaha/
├── backend/
│   ├── prisma/              # schema.prisma, migration'lar, seed.ts
│   ├── src/
│   │   ├── api/
│   │   │   ├── auth/        # giriş, JWT
│   │   │   ├── institutions/# kurum + lisans yönetimi
│   │   │   ├── employees/   # çalışan, mesai, konum
│   │   │   ├── patients/    # hasta + risk seviyesi
│   │   │   ├── tasks/       # görev oluşturma / atama / durum
│   │   │   ├── financials/  # gelir-gider ve özet
│   │   │   └── common/      # guards, filters, audit log, decorators
│   │   ├── database/        # PrismaModule / PrismaService
│   │   └── main.ts
│   └── railway.json
├── frontend/
│   ├── src/
│   │   ├── api/             # axios istemcisi ve API katmanı
│   │   ├── components/      # DataTable, Skeleton, ConfirmationModal...
│   │   ├── features/        # auth · institutions · employee · financials
│   │   ├── hooks/           # React Query hook'ları, konum takibi
│   │   ├── store/           # Redux store
│   │   └── constants/
│   └── vercel.json
└── DEPLOY.md                # Canlıya alma rehberi
```

---

## 🔌 API Özeti

Tüm uç noktalar `/api` öneki altındadır (sağlık kontrolü: `GET /api/health`).

| Alan | Uç Nokta | Rol |
|---|---|---|
| **Auth** | `POST /auth/login` · `GET /auth/profile` | Herkes / giriş yapmış |
| **Kurumlar** | `GET/POST /institutions` · `GET/PATCH/DELETE /institutions/:id` | ADMIN |
| **Lisans** | `PATCH /institutions/:id/license/renew` · `GET /institutions/:id/license/history` | ADMIN |
| **Çalışanlar** | `GET/POST /employees` · `GET/PATCH/DELETE /employees/:id` · `PATCH /employees/:id/assign` · `GET /employees/dashboard` | INSTITUTION (+ EMPLOYEE kendi profili) |
| **Hastalar** | `GET/POST /patients` · `GET/PATCH/DELETE /patients/:id` | INSTITUTION |
| **Görevler** | `POST/GET /tasks` · `PATCH /tasks/:id/assign` · `GET /tasks/my-tasks` · `PATCH /tasks/:id/status` | INSTITUTION / EMPLOYEE |
| **Finans** | `POST/GET /financials` · `GET /financials/summary` | INSTITUTION |

---

## 🚀 Yerel Kurulum

### Gereksinimler
- Node.js **20+**
- PostgreSQL (yerel veya [Neon](https://neon.tech))

### 1) Repoyu klonlayın
```bash
git clone https://github.com/harunislam01/MEDISAHA-WEB.git
cd MEDISAHA-WEB
```

### 2) Backend
```bash
cd backend
cp .env.example .env          # DATABASE_URL ve JWT_SECRET değerlerini doldurun
npm install
npx prisma migrate deploy     # tabloları oluşturur
SEED_DEMO_DATA=true npx prisma db seed   # admin + demo veri (isteğe bağlı)
npm run start:dev             # http://localhost:3000/api/health
```

`JWT_SECRET` için güçlü bir anahtar üretin:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3) Frontend
```bash
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev                   # http://localhost:5173
```

### Ortam Değişkenleri

| Değişken | Konum | Açıklama |
|---|---|---|
| `DATABASE_URL` | backend | PostgreSQL bağlantı adresi |
| `JWT_SECRET` | backend | En az 32 karakterlik rastgele anahtar |
| `CORS_ALLOWED_ORIGINS` | backend | İzin verilen frontend adresleri (virgülle ayrılır, `*` kabul edilmez) |
| `SEED_ADMIN_PASSWORD` | backend (seed) | Uzak veritabanında admin şifresi (zorunlu) |
| `SEED_DEMO_DATA` / `SEED_DEMO_PASSWORD` | backend (seed) | Demo kurum, çalışan, hasta ve görev verisi |
| `VITE_API_URL` | frontend | Backend adresi (sonunda `/api` olmalı) |

### Testler
```bash
cd backend
npm test
```
Testler; kurumlar arası veri izolasyonunu, görev atama kurallarını, mesai kilidini ve finans özetini kapsar.

---

## ☁️ Canlıya Alma

Neon + Railway + Vercel üzerinde adım adım dağıtım için [DEPLOY.md](./DEPLOY.md) dosyasına bakın.

---

## 🖼️ Ekran Görüntüleri

<!-- Ekran görüntülerini docs/screenshots klasörüne ekleyip aşağıdaki satırları açın -->
<!--
| Giriş | Kurum Paneli |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Canlı Harita | Çalışan Portalı |
|---|---|
| ![Map](docs/screenshots/map.png) | ![Employee](docs/screenshots/employee.png) |
-->

---

## 🗺️ Yol Haritası

- [ ] Hasta portalı (`PATIENT` rolü)
- [ ] Bildirimler (görev atandığında anlık uyarı)
- [ ] Raporlama ve dışa aktarma (PDF / Excel)
- [ ] Refresh token ve oturum yönetimi
- [ ] Uçtan uca (E2E) testlerin genişletilmesi
- [ ] CI/CD (GitHub Actions)

---

## 👤 Geliştirici

**Harun İslam EREN**
GitHub: [@harunislam01](https://github.com/harunislam01)

---

<div align="center">
<sub>MediSaha — Saha operasyonlarını kolaylaştırır ve sadeleştirir.</sub>
</div>
