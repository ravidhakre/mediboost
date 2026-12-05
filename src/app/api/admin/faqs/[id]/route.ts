import { NextResponse } from "next/server";
import {
  extractClientIp,
  getCurrentAdmin,
  hasAdminPermission,
  logAdminAction,
} from "@/lib/auth";
import { deleteFaq, updateFaq } from "@/lib/repository";
import { faqInputSchema } from "@/lib/validation";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasAdminPermission(admin, "manager")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = faqInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid FAQ data." },
        { status: 400 }
      );
    }

    const updated = updateFaq(Number(id), parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
    }
    logAdminAction({
      admin,
      action: "FAQ_UPDATED",
      entityType: "faq",
      entityId: id,
      ipAddress: extractClientIp(request),
    });
    return NextResponse.json({ faq: updated });
  } catch (err) {
    console.error("[PUT /api/admin/faqs/:id]", err);
    return NextResponse.json({ error: "Unable to update FAQ." }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasAdminPermission(admin, "manager")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const deleted = deleteFaq(Number(id));
  if (!deleted) {
    return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
  }
  logAdminAction({
    admin,
    action: "FAQ_DELETED",
    entityType: "faq",
    entityId: id,
    ipAddress: extractClientIp(request),
  });
  return NextResponse.json({ success: true });
}
