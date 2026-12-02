import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/constants/app";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(APP_CONFIG.SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
