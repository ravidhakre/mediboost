import { NextResponse } from "next/server";
import {
  extractClientIp,
  getCurrentAdmin,
  hasAdminPermission,
  logAdminAction,
} from "@/lib/auth";
import { updatePolicyBySlug } from "@/lib/repository";
import { policyUpdateSchema } from "@/lib/validation";

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasAdminPermission(admin, "manager")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { slug } = await context.params;
    const body = await request.json();
    const parsed = policyUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid policy content." },
        { status: 400 }
      );
    }

    const updated = updatePolicyBySlug(slug, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Policy page not found." }, { status: 404 });
    }

    logAdminAction({
      admin,
      action: "POLICY_UPDATED",
      entityType: "policy_page",
      entityId: slug,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ policy: updated });
  } catch (err) {
    console.error("[PUT /api/admin/policies/:slug]", err);
    return NextResponse.json(
      { error: "Unable to update policy page." },
      { status: 400 }
    );
  }
}
