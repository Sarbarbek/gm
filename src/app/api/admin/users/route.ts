import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { userCreateSchema } from "@/lib/validation";
import { jsonError, jsonOk, requireAdminSession } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdminSession(["SUPER_ADMIN"]);
  if ("response" in auth) return auth.response;

  if (!process.env.DATABASE_URL) return jsonOk({ users: [] });
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    return jsonOk({ users });
  } catch {
    return jsonError("Failed to load users", 500);
  }
}

export async function POST(req: Request) {
  const auth = await requireAdminSession(["SUPER_ADMIN"]);
  if ("response" in auth) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = userCreateSchema.safeParse(body);
  if (!parsed.success) return jsonError("Validation failed", 400);

  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        passwordHash,
        fullName: parsed.data.fullName,
        role: parsed.data.role,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
      },
    });
    return jsonOk({ user }, 201);
  } catch {
    return jsonError("Failed to create user (email may exist)", 400);
  }
}
