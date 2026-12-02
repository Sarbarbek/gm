import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk, requireAdminSession } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdminSession();
  if ("response" in auth) return auth.response;

  if (!process.env.DATABASE_URL) {
    return jsonOk({ leads: [] });
  }

  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return jsonOk({ leads });
  } catch {
    return jsonError("Failed to fetch leads", 500);
  }
}
