import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { CarCategory, PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

function parsePriceToBigInt(priceStr: string | null | undefined): bigint {
  if (!priceStr) return BigInt(0);
  // If multiple prices exist (e.g. "220 951 360 so'm 198 451 360 so'm"), take the first numeric group
  const match = priceStr.match(/\d[\d\s\u00a0]*/);
  if (!match) return BigInt(0);
  const digits = match[0].replace(/\D/g, "");
  return digits ? BigInt(digits) : BigInt(0);
}

function toPublicImagePath(localPath: string | null | undefined): string | null {
  if (!localPath) return null;
  if (localPath.startsWith("assets/images/")) {
    return "/" + localPath.replace(/^assets\//, "");
  }
  return localPath.startsWith("/") ? localPath : "/" + localPath;
}

function mapCategory(cat: string): CarCategory {
  if (cat === "CARS-SEDAN") return CarCategory.CARS_SEDAN;
  if (cat === "LCV") return CarCategory.LCV;
  return CarCategory.SUV;
}

async function main() {
  const dataPath = path.resolve(process.cwd(), "data", "cars.json");
  const raw = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
  const cars = raw.cars as Array<Record<string, any>>;

  console.log(`Seeding ${cars.length} cars into Supabase PostgreSQL...`);

  for (let idx = 0; idx < cars.length; idx++) {
    const c = cars[idx];
    const startingPrice = parsePriceToBigInt(c.key_specs?.starting_price);
    const thumb =
      toPublicImagePath(c.colors?.[0]?.image?.local_path) ||
      toPublicImagePath(c.hero?.desktop_image?.local_path);

    const carRecord = await prisma.car.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        category: mapCategory(c.category),
        startingPrice,
        startingPriceText: c.key_specs?.starting_price ?? "",
        heroDesktopImg: toPublicImagePath(c.hero?.desktop_image?.local_path),
        heroMobileImg: toPublicImagePath(c.hero?.mobile_image?.local_path),
        thumbnailImg: thumb,
        keySpecs: c.key_specs?.items ?? [],
        specifications: c.specifications ?? {},
        exterior: c.exterior ?? null,
        interior: c.interior ?? null,
        gallery: (c.gallery ?? []).map((g: any) => ({
          original_url: g.original_url,
          url: toPublicImagePath(g.local_path),
        })),
        brochureUrl: c.brochure_url ?? null,
        sortOrder: idx,
      },
      create: {
        slug: c.slug,
        name: c.name,
        category: mapCategory(c.category),
        startingPrice,
        startingPriceText: c.key_specs?.starting_price ?? "",
        heroDesktopImg: toPublicImagePath(c.hero?.desktop_image?.local_path),
        heroMobileImg: toPublicImagePath(c.hero?.mobile_image?.local_path),
        thumbnailImg: thumb,
        keySpecs: c.key_specs?.items ?? [],
        specifications: c.specifications ?? {},
        exterior: c.exterior ?? null,
        interior: c.interior ?? null,
        gallery: (c.gallery ?? []).map((g: any) => ({
          original_url: g.original_url,
          url: toPublicImagePath(g.local_path),
        })),
        brochureUrl: c.brochure_url ?? null,
        sortOrder: idx,
      },
    });

    await prisma.carColor.deleteMany({ where: { carId: carRecord.id } });
    for (let ci = 0; ci < (c.colors ?? []).length; ci++) {
      const col = c.colors[ci];
      await prisma.carColor.create({
        data: {
          carId: carRecord.id,
          name: col.name,
          hex: col.hex || "#cccccc",
          imageUrl: toPublicImagePath(col.image?.local_path),
          sortOrder: ci,
        },
      });
    }

    await prisma.carTrim.deleteMany({ where: { carId: carRecord.id } });
    for (let ti = 0; ti < (c.trims ?? []).length; ti++) {
      const tr = c.trims[ti];
      const oldP = parsePriceToBigInt(tr.old_price);
      await prisma.carTrim.create({
        data: {
          carId: carRecord.id,
          name: tr.name,
          price: parsePriceToBigInt(tr.price),
          priceText: tr.price ?? "",
          oldPrice: oldP > BigInt(0) ? oldP : null,
          highlights: tr.highlights ?? [],
          imageUrl: toPublicImagePath(tr.image?.local_path),
          sortOrder: ti,
        },
      });
    }
  }

  // Seed default dealers if empty
  const dealerCount = await prisma.dealer.count();
  if (dealerCount === 0) {
    await prisma.dealer.createMany({
      data: [
        {
          name: {
            uz: "Sergeli Avtotexxizmat",
            ru: "Сергели Автотехсервис",
            en: "Sergeli Avtotexxizmat",
          },
          region: "Toshkent shahri",
          address: {
            uz: "Toshkent sh., Sergeli tumani, Toshkent halqa yo'li",
            ru: "г. Ташкент, Сергелийский район, ТКАД",
            en: "Tashkent, Sergeli district, Ring Road",
          },
          phone: "+998 71 215 77 77",
          workingHours: {
            uz: "Du-Sha: 09:00 - 19:00",
            ru: "Пн-Сб: 09:00 - 19:00",
            en: "Mon-Sat: 09:00 - 19:00",
          },
          isServiceCenter: true,
        },
        {
          name: {
            uz: "Samarqand Avtomarkaz",
            ru: "Самарканд Автоцентр",
            en: "Samarkand Auto Center",
          },
          region: "Samarqand",
          address: {
            uz: "Samarqand sh., Amir Temur ko'chasi, 145",
            ru: "г. Самарканд, ул. Амира Темура, 145",
            en: "Samarkand, Amir Temur st., 145",
          },
          phone: "+998 66 233 44 55",
          workingHours: {
            uz: "Du-Sha: 09:00 - 18:00",
            ru: "Пн-Сб: 09:00 - 18:00",
            en: "Mon-Sat: 09:00 - 18:00",
          },
          isServiceCenter: true,
        },
      ],
    });
  }

  // Seed default offers if empty
  const offerCount = await prisma.offer.count();
  if (offerCount === 0) {
    await prisma.offer.createMany({
      data: [
        {
          title: {
            uz: "Chevrolet Tracker uchun maxsus chegirma",
            ru: "Специальная скидка на Chevrolet Tracker",
            en: "Special Offer on Chevrolet Tracker",
          },
          description: {
            uz: "Tanlangan komplektatsiyalar uchun qulay narx va tezkor rasmiylashtirish.",
            ru: "Выгодная цена и быстрое оформление для выбранных комплектаций.",
            en: "Special pricing and fast processing on selected trims.",
          },
          badge: { uz: "Aksiya", ru: "Акция", en: "Promo" },
          imageUrl: "/images/tracker/colors/summit-white-6eb137.png",
        },
        {
          title: {
            uz: "Chevrolet Onix — qulay muddatli to'lov",
            ru: "Chevrolet Onix — выгодная рассрочка",
            en: "Chevrolet Onix — Flexible Installments",
          },
          description: {
            uz: "Boshlang'ich to'lov 25% dan boshlab 36 oygacha bo'lib to'lash imkoniyati.",
            ru: "Первоначальный взнос от 25%, срок до 36 месяцев.",
            en: "Down payment starting from 25% for up to 36 months.",
          },
          badge: { uz: "Kredit", ru: "Кредит", en: "Credit" },
          imageUrl: "/images/onix/colors/summit-white-gaz-748c9c.png",
        },
      ],
    });
  }

  // Seed Super Admin
  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@chevrolet.uz";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "Admin12345!";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        fullName: "Super Admin",
        role: UserRole.SUPER_ADMIN,
      },
    });
    console.log(`Created Super Admin: ${adminEmail}`);
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
