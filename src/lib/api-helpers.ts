import { NextResponse } from "next/server";
import { getServerSession, hasRole, type SessionPayload, type SessionRole } from "@/lib/auth";

export function jsonOk(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireAdminSession(
  roles: SessionRole[] = ["SUPER_ADMIN", "MANAGER"]
): Promise<{ session: SessionPayload } | { response: NextResponse }> {
  const session = await getServerSession();
  if (!session) {
    return { response: jsonError("Unauthorized", 401) };
  }
  if (!hasRole(session, roles)) {
    return { response: jsonError("Forbidden", 403) };
  }
  return { session };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") || "unknown";
}
