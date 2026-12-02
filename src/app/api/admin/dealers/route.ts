import { prisma } from "@/lib/prisma";
import { dealerMutationSchema } from "@/lib/validation";
import { jsonError, jsonOk, requireAdminSession } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdminSession();
  if ("response" in auth) return auth.response;

  if (!process.env.DATABASE_URL) return jsonOk({ dealers: [] });
  try {
    const dealers = await prisma.dealer.findMany({ orderBy: { createdAt: "desc" } });
    return jsonOk({ dealers });
  } catch {
    return jsonError("Failed to fetch dealers", 500);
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

  const parsed = dealerMutationSchema.safeParse(body);
  if (!parsed.success) return jsonError("Validation failed", 400);

  try {
    const created = await prisma.dealer.create({ data: parsed.data });
    return jsonOk({ dealer: created }, 201);
  } catch {
    return jsonError("Failed to create dealer", 500);
  }
}
