import { NextResponse } from "next/server";
import {
  extractClientIp,
  getCurrentAdmin,
  hasAdminPermission,
  logAdminAction,
} from "@/lib/auth";
import { getSiteSettings, updateSiteSettingKey } from "@/lib/repository";
import type { SiteSettingsBundle } from "@/lib/types";
import { paymentSettingsSchema, pricingSettingsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALLOWED_KEYS: Array<keyof SiteSettingsBundle> = [
  "pricing",
  "payment",
  "hero",
  "banners",
  "benefits",
  "howToUse",
  "about",
  "contact",
  "footer",
  "analytics",
];

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ settings: getSiteSettings() });
}

export async function PUT(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasAdminPermission(admin, "manager")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      section?: keyof SiteSettingsBundle;
      value?: unknown;
    };

    if (!body.section || !ALLOWED_KEYS.includes(body.section)) {
      return NextResponse.json(
        { error: "Invalid settings section." },
        { status: 400 }
      );
    }

    let validatedValue = body.value;
    if (body.section === "pricing") {
      const parsed = pricingSettingsSchema.safeParse(body.value);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid pricing settings." },
          { status: 400 }
        );
      }
      validatedValue = parsed.data;
    } else if (body.section === "payment") {
      const parsed = paymentSettingsSchema.safeParse(body.value);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid payment settings." },
          { status: 400 }
        );
      }
      validatedValue = parsed.data;
    }

    updateSiteSettingKey(
      body.section,
      validatedValue as SiteSettingsBundle[typeof body.section]
    );

    logAdminAction({
      admin,
      action: `SETTINGS_UPDATED_${body.section.toUpperCase()}`,
      entityType: "site_settings",
      entityId: body.section,
      details: { section: body.section },
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ settings: getSiteSettings() });
  } catch (err) {
    console.error("[PUT /api/admin/settings]", err);
    return NextResponse.json(
      { error: "Unable to save settings." },
      { status: 400 }
    );
  }
}
