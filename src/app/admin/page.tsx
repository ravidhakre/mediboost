import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getCurrentAdmin } from "@/lib/auth";
import { getGatewayPublicConfig } from "@/lib/payment-gateway";
import { getDashboardStats, getSiteSettings } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return <AdminLoginForm />;
  }

  const settings = getSiteSettings();
  const stats = getDashboardStats();
  const gateway = getGatewayPublicConfig();

  return (
    <AdminDashboardClient
      admin={admin}
      initialSettings={settings}
      initialStats={stats}
      initialGateway={gateway}
    />
  );
}
