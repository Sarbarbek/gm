import { prisma } from "@/lib/prisma";
import { updateLeadSchema } from "@/lib/validation";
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

  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 400);
  }

  try {
    const updated = await prisma.lead.update({
      where: { id },
      data: parsed.data,
    });
    return jsonOk({ lead: updated });
  } catch {
    return jsonError("Failed to update lead", 400);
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
    await prisma.lead.delete({ where: { id } });
    return jsonOk({ deleted: true });
  } catch {
    return jsonError("Failed to delete lead", 400);
  }
}
