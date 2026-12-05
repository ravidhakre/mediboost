import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  authenticateAdminCredentials,
  createAdminSession,
  extractClientIp,
  logAdminAction,
} from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const admin = authenticateAdminCredentials(
      parsed.data.email,
      parsed.data.password
    );
    const ip = extractClientIp(request);

    if (!admin) {
      logAdminAction({
        admin: null,
        action: "ADMIN_LOGIN_FAILED",
        entityType: "auth",
        details: { email: parsed.data.email },
        ipAddress: ip,
      });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const userAgent = request.headers.get("user-agent") || "";
    const session = createAdminSession(admin.id, ip, userAgent);

    logAdminAction({
      admin,
      action: "ADMIN_LOGIN_SUCCESS",
      entityType: "auth",
      entityId: admin.id,
      ipAddress: ip,
    });

    const response = NextResponse.json({ admin });
    response.cookies.set(ADMIN_COOKIE_NAME, session.rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      expires: session.expiresAt,
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("[POST /api/admin/auth/login]", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
