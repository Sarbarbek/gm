import { prisma } from "@/lib/prisma";
import { carMutationSchema } from "@/lib/validation";
import { jsonError, jsonOk, requireAdminSession } from "@/lib/api-helpers";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = carMutationSchema.partial().safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 400);
  }

  try {
    const d = parsed.data;
    const updated = await prisma.car.update({
      where: { id },
      data: {
        ...(d.slug !== undefined ? { slug: d.slug } : {}),
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.startingPrice !== undefined ? { startingPrice: BigInt(d.startingPrice) } : {}),
        ...(d.startingPriceText !== undefined ? { startingPriceText: d.startingPriceText } : {}),
        ...(d.thumbnailImg !== undefined ? { thumbnailImg: d.thumbnailImg } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
      },
    });
    return jsonOk({ id: updated.id, isPublished: updated.isPublished });
  } catch {
    return jsonError("Failed to update car", 400);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(["SUPER_ADMIN"]);
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  try {
    await prisma.car.delete({ where: { id } });
    return jsonOk({ deleted: true });
  } catch {
    return jsonError("Failed to delete car", 400);
  }
}
