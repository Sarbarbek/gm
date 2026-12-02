import { prisma } from "@/lib/prisma";
import { createLeadSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, jsonError, jsonOk } from "@/lib/api-helpers";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`lead:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return jsonError("Too many requests. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON body", 400);
  }

  const parsed = createLeadSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 400);
  }

  if (!process.env.DATABASE_URL) {
    return jsonError("Database is not configured yet", 503);
  }

  try {
    const data = parsed.data;
    // Resolve carId only if it exists in DB
    let validCarId: string | null = null;
    if (data.carId) {
      const car = await prisma.car.findUnique({
        where: { id: data.carId },
        select: { id: true },
      });
      validCarId = car?.id ?? null;
    }

    const lead = await prisma.lead.create({
      data: {
        carId: validCarId,
        carName: data.carName ?? null,
        trimName: data.trimName ?? null,
        type: data.type,
        fullName: data.fullName,
        phone: data.phone,
        region: data.region,
        comment: data.comment ?? null,
      },
    });

    return jsonOk({ id: lead.id, status: lead.status }, 201);
  } catch {
    return jsonError("Failed to save inquiry", 500);
  }
}
