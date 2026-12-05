import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  destroyAdminSession,
  extractClientIp,
  getCurrentAdmin,
  logAdminAction,
} from "@/lib/auth";

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (admin) {
    logAdminAction({
      admin,
      action: "ADMIN_LOGOUT",
      entityType: "auth",
      entityId: admin.id,
      ipAddress: extractClientIp(request),
    });
  }
  await destroyAdminSession();

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
  return response;
}
