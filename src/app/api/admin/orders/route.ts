import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { listOrdersFiltered } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const orders = listOrdersFiltered({
    search: searchParams.get("search") || undefined,
    status: searchParams.get("status") || undefined,
    paymentMethod: searchParams.get("paymentMethod") || undefined,
    paymentStatus: searchParams.get("paymentStatus") || undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
    limit: 300,
  });

  return NextResponse.json({ orders });
}
