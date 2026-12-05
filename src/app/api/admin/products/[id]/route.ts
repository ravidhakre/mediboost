import { NextResponse } from "next/server";
import {
  extractClientIp,
  getCurrentAdmin,
  hasAdminPermission,
  logAdminAction,
} from "@/lib/auth";
import { deleteProduct, updateProduct } from "@/lib/repository";
import { productInputSchema } from "@/lib/validation";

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
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const body = await request.json();
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data." },
        { status: 400 }
      );
    }

    const updated = updateProduct(productId, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    logAdminAction({
      admin,
      action: "PRODUCT_UPDATED",
      entityType: "product",
      entityId: productId,
      details: { slug: updated.slug, mrpPaisa: updated.mrpPaisa, discount: updated.discountPercent },
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to update product.";
    return NextResponse.json({ error: message }, { status: 400 });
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
  if (!hasAdminPermission(admin, "super_admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const productId = Number(id);
    const deleted = deleteProduct(productId);
    if (!deleted) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    logAdminAction({
      admin,
      action: "PRODUCT_DELETED",
      entityType: "product",
      entityId: productId,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to delete product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
