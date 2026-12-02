import { prisma } from "@/lib/prisma";
import { getAllCars } from "@/lib/cars-repository";
import { carMutationSchema } from "@/lib/validation";
import { jsonError, jsonOk, requireAdminSession } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdminSession();
  if ("response" in auth) return auth.response;

  const cars = await getAllCars(false);
  return jsonOk({ cars });
}

export async function POST(req: Request) {
  const auth = await requireAdminSession();
  if ("response" in auth) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = carMutationSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 400);
  }

  try {
    const d = parsed.data;
    const created = await prisma.car.create({
      data: {
        slug: d.slug,
        name: d.name,
        category: d.category,
        startingPrice: BigInt(d.startingPrice),
        startingPriceText: d.startingPriceText,
        heroDesktopImg: d.heroDesktopImg ?? null,
        heroMobileImg: d.heroMobileImg ?? null,
        thumbnailImg: d.thumbnailImg ?? null,
        isPublished: d.isPublished,
        sortOrder: d.sortOrder,
      },
    });
    return jsonOk({ id: created.id, slug: created.slug }, 201);
  } catch {
    return jsonError("Failed to create car (slug may already exist)", 400);
  }
}
