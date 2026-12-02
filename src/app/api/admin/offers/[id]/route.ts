import { prisma } from "@/lib/prisma";
import { offerMutationSchema } from "@/lib/validation";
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

  const parsed = offerMutationSchema.partial().safeParse(body);
  if (!parsed.success) return jsonError("Validation failed", 400);

  try {
    const d = parsed.data;
    const updated = await prisma.offer.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.badge !== undefined ? { badge: d.badge ?? undefined } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
        ...(d.validUntil !== undefined
          ? { validUntil: d.validUntil ? new Date(d.validUntil) : null }
          : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      },
    });
    return jsonOk({ offer: updated });
  } catch {
    return jsonError("Failed to update offer", 400);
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
    await prisma.offer.delete({ where: { id } });
    return jsonOk({ deleted: true });
  } catch {
    return jsonError("Failed to delete offer", 400);
  }
}
