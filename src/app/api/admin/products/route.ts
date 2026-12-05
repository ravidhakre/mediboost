import { NextResponse } from "next/server";
import {
  extractClientIp,
  getCurrentAdmin,
  hasAdminPermission,
  logAdminAction,
} from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/repository";
import { productInputSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ products: listProducts({ includeHidden: true }) });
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
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data." },
        { status: 400 }
      );
    }

    const product = createProduct(parsed.data);
    logAdminAction({
      admin,
      action: "PRODUCT_CREATED",
      entityType: "product",
      entityId: product.id,
      details: { slug: product.slug, name: product.name },
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to create product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
