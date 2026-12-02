import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { APP_CONFIG } from "@/constants/app";

export type SessionRole = "SUPER_ADMIN" | "MANAGER";

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: SessionRole;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "dev-only-fallback-secret-change-in-prod-32chars";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${APP_CONFIG.SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId === "string" &&
      typeof payload.email === "string" &&
      typeof payload.fullName === "string" &&
      (payload.role === "SUPER_ADMIN" || payload.role === "MANAGER")
    ) {
      return {
        userId: payload.userId,
        email: payload.email,
        fullName: payload.fullName,
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(APP_CONFIG.SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function hasRole(session: SessionPayload | null, allowed: SessionRole[]): boolean {
  if (!session) return false;
  return allowed.includes(session.role);
}
