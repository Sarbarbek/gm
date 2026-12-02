import { prisma } from "@/lib/prisma";
import { offerMutationSchema } from "@/lib/validation";
import { jsonError, jsonOk, requireAdminSession } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdminSession();
  if ("response" in auth) return auth.response;

  if (!process.env.DATABASE_URL) return jsonOk({ offers: [] });
  try {
    const offers = await prisma.offer.findMany({ orderBy: { createdAt: "desc" } });
    return jsonOk({ offers });
  } catch {
    return jsonError("Failed to fetch offers", 500);
  }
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

  const parsed = offerMutationSchema.safeParse(body);
  if (!parsed.success) return jsonError("Validation failed", 400);

  try {
    const d = parsed.data;
    const created = await prisma.offer.create({
      data: {
        title: d.title,
        description: d.description,
        badge: d.badge ?? undefined,
        imageUrl: d.imageUrl ?? null,
        validUntil: d.validUntil ? new Date(d.validUntil) : null,
        isActive: d.isActive,
      },
    });
    return jsonOk({ offer: created }, 201);
  } catch {
    return jsonError("Failed to create offer", 500);
  }
}
