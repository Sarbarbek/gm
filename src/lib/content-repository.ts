import { prisma } from "@/lib/prisma";

export interface DealerDTO {
  id: string;
  name: Record<string, string>;
  region: string;
  address: Record<string, string>;
  phone: string;
  workingHours: Record<string, string>;
  isServiceCenter: boolean;
  isActive: boolean;
}

export interface OfferDTO {
  id: string;
  title: Record<string, string>;
  description: Record<string, string>;
  badge: Record<string, string> | null;
  imageUrl: string | null;
  validUntil: string | null;
  isActive: boolean;
}

const FALLBACK_DEALERS: DealerDTO[] = [
  {
    id: "dealer-tashkent-1",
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
    isActive: true,
  },
  {
    id: "dealer-samarkand-1",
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
    isActive: true,
  },
];

const FALLBACK_OFFERS: OfferDTO[] = [
  {
    id: "offer-tracker",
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
    validUntil: null,
    isActive: true,
  },
  {
    id: "offer-onix",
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
    validUntil: null,
    isActive: true,
  },
];

export async function getActiveDealers(): Promise<DealerDTO[]> {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await prisma.dealer.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
      });
      if (rows.length > 0) {
        return rows.map((d) => ({
          id: d.id,
          name: d.name as Record<string, string>,
          region: d.region,
          address: d.address as Record<string, string>,
          phone: d.phone,
          workingHours: d.workingHours as Record<string, string>,
          isServiceCenter: d.isServiceCenter,
          isActive: d.isActive,
        }));
      }
    } catch {
      // fallback
    }
  }
  return FALLBACK_DEALERS;
}

export async function getActiveOffers(): Promise<OfferDTO[]> {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await prisma.offer.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
      });
      if (rows.length > 0) {
        return rows.map((o) => ({
          id: o.id,
          title: o.title as Record<string, string>,
          description: o.description as Record<string, string>,
          badge: (o.badge as Record<string, string>) ?? null,
          imageUrl: o.imageUrl,
          validUntil: o.validUntil ? o.validUntil.toISOString() : null,
          isActive: o.isActive,
        }));
      }
    } catch {
      // fallback
    }
  }
  return FALLBACK_OFFERS;
}
