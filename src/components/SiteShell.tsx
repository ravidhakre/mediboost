import React from "react";
import { getSiteSettings } from "@/lib/repository";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const settings = getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8ED] text-[#252A27]">
      <Header promoStrip={settings.pricing.promoStrip} />
      <main className="flex-1">{children}</main>
      <Footer footer={settings.footer} contact={settings.contact} />
    </div>
  );
}
