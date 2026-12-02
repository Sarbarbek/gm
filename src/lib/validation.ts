import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email().max(150),
  password: z.string().min(6).max(128),
});

export const createLeadSchema = z.object({
  carId: z.string().trim().optional().nullable(),
  carName: z.string().trim().max(120).optional().nullable(),
  trimName: z.string().trim().max(120).optional().nullable(),
  type: z.enum(["TEST_DRIVE", "CONSULTATION", "CREDIT"]).default("CONSULTATION"),
  fullName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(30)
    .regex(/^[+\d\s()-]+$/),
  region: z.string().trim().min(2).max(80),
  comment: z.string().trim().max(1000).optional().nullable(),
});

export const updateLeadSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "CLOSED"]).optional(),
  adminNote: z.string().trim().max(1000).optional().nullable(),
});

export const carMutationSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(120),
  category: z.enum(["SUV", "CARS_SEDAN", "LCV"]),
  startingPrice: z.coerce.number().int().min(0),
  startingPriceText: z.string().trim().max(80).default(""),
  heroDesktopImg: z.string().trim().max(300).optional().nullable(),
  heroMobileImg: z.string().trim().max(300).optional().nullable(),
  thumbnailImg: z.string().trim().max(300).optional().nullable(),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const dealerMutationSchema = z.object({
  name: z.object({
    uz: z.string().trim().min(2).max(120),
    ru: z.string().trim().min(2).max(120),
    en: z.string().trim().min(2).max(120),
  }),
  region: z.string().trim().min(2).max(80),
  address: z.object({
    uz: z.string().trim().min(2).max(250),
    ru: z.string().trim().min(2).max(250),
    en: z.string().trim().min(2).max(250),
  }),
  phone: z.string().trim().min(7).max(40),
  workingHours: z.object({
    uz: z.string().trim().min(2).max(100),
    ru: z.string().trim().min(2).max(100),
    en: z.string().trim().min(2).max(100),
  }),
  isServiceCenter: z.boolean().default(true),
  isActive: z.boolean().default(true),
});

export const offerMutationSchema = z.object({
  title: z.object({
    uz: z.string().trim().min(2).max(160),
    ru: z.string().trim().min(2).max(160),
    en: z.string().trim().min(2).max(160),
  }),
  description: z.object({
    uz: z.string().trim().min(2).max(600),
    ru: z.string().trim().min(2).max(600),
    en: z.string().trim().min(2).max(600),
  }),
  badge: z
    .object({
      uz: z.string().trim().max(40),
      ru: z.string().trim().max(40),
      en: z.string().trim().max(40),
    })
    .optional()
    .nullable(),
  imageUrl: z.string().trim().max(300).optional().nullable(),
  validUntil: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const userCreateSchema = z.object({
  email: z.string().trim().email().max(150),
  password: z.string().min(8).max(128),
  fullName: z.string().trim().min(2).max(120),
  role: z.enum(["SUPER_ADMIN", "MANAGER"]).default("MANAGER"),
});
