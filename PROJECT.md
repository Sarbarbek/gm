# PROJECT.md — GM Uzbekistan (Chevrolet) Web Platform

## 1. Loyiha haqida
- **Nomi:** GM Uzbekistan / Chevrolet Rasmiy Veb-sayti va Admin Paneli
- **Maqsad:** Chevrolet avtomobillarining katalogi, texnik xususiyatlari, rang va komplektatsiyalari, taqqoslash, kredit kalkulyatori, dilerlik markazlari hamda mijoz arizalarini boshqarish tizimi.
- **Tillar:** O'zbek (`uz`), Rus (`ru`), Ingliz (`en`) — har biri alohida JSON faylda (`src/messages/{uz,ru,en}.json`), barcha UI matnlar `I18N_KEYS` konstantalari orqali chaqiriladi.

## 2. Texnologik Stack (Vercel-ready)
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS + Lucide Icons
- **Database & ORM:** Supabase (PostgreSQL) + Prisma ORM
- **Validatsiya:** Zod
- **Autentifikatsiya:** `bcryptjs` + `jose` (`HttpOnly`, `Secure`, `SameSite=Lax` cookie session)
- **Testlash:** Vitest

## 3. Rollar modeli (RBAC)
- `SUPER_ADMIN`: Barcha bo'limlar, foydalanuvchilar va rollarni boshqarish.
- `MANAGER`: Avtomobillar, dilerlar, aksiyalar va mijoz arizalarini (Leads) boshqarish.

## 4. Papkalar strukturasi
- `src/app/[locale]/(public)/` — Ommaviy sahifalar (Home, Models, Detail, Compare, Calculator, Dealers, Offers, Warranty, FAQ)
- `src/app/[locale]/admin/` — Admin Panel sahifalari
- `src/app/api/` — REST API Route Handlers (Public va Admin)
- `src/constants/` — Marshrutlar, i18n kalitlari va ilova konstantalari
- `src/messages/` — `uz.json`, `ru.json`, `en.json` tarjima fayllari
- `src/lib/` — Auth, DB (Prisma), Rate-limit, Credit Calculator, Validatsiya
- `prisma/` — `schema.prisma` va `seed.ts`
- `public/images/` — Avtomobillar rasmlari

## 5. Environment Variables (qiymatlarsiz)
- `DATABASE_URL` — Supabase PostgreSQL connection pooling URL (PgBouncer)
- `DIRECT_URL` — Supabase PostgreSQL direct connection URL (Prisma migrations uchun)
- `AUTH_SECRET` — JWT session imzolash uchun kamida 32 belgili maxfiy kalit
- `ADMIN_SEED_EMAIL` — Boshlang'ich Super Admin emaili
- `ADMIN_SEED_PASSWORD` — Boshlang'ich Super Admin paroli
- `NEXT_PUBLIC_SITE_URL` — Saytning asosiy URL manzili

## 6. Asosiy buyruqlar
- `npm run dev` — Lokal development server
- `npm run build` — Production build (Vercel)
- `npm run lint` — ESLint tekshiruvi
- `npm run typecheck` — TypeScript `tsc --noEmit`
- `npm run test` — Vitest unit testlar
- `npx prisma migrate dev` — DB migratsiya
- `npx prisma db seed` — `data/cars.json` dan boshlang'ich ma'lumotlarni yuklash
