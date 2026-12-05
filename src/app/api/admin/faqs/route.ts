import { NextResponse } from "next/server";
import {
  extractClientIp,
  getCurrentAdmin,
  hasAdminPermission,
  logAdminAction,
} from "@/lib/auth";
import { createFaq, listFaqs } from "@/lib/repository";
import { faqInputSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ faqs: listFaqs(true) });
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasAdminPermission(admin, "manager")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = faqInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid FAQ data." },
        { status: 400 }
      );
    }
    const faq = createFaq(parsed.data);
    logAdminAction({
      admin,
      action: "FAQ_CREATED",
      entityType: "faq",
      entityId: faq.id,
      ipAddress: extractClientIp(request),
    });
    return NextResponse.json({ faq }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/faqs]", err);
    return NextResponse.json({ error: "Unable to create FAQ." }, { status: 400 });
  }
}
