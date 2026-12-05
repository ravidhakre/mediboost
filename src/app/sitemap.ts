import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    { path: "/", priority: 1.0, freq: "daily" as const },
    { path: "/checkout", priority: 0.9, freq: "daily" as const },
    { path: "/about", priority: 0.8, freq: "weekly" as const },
    { path: "/faqs", priority: 0.8, freq: "weekly" as const },
    { path: "/contact", priority: 0.7, freq: "monthly" as const },
    { path: "/track-order", priority: 0.7, freq: "weekly" as const },
    { path: "/privacy-policy", priority: 0.5, freq: "monthly" as const },
    { path: "/terms-and-conditions", priority: 0.5, freq: "monthly" as const },
    { path: "/shipping-policy", priority: 0.5, freq: "monthly" as const },
    { path: "/cancellation-policy", priority: 0.5, freq: "monthly" as const },
    { path: "/return-refund-policy", priority: 0.5, freq: "monthly" as const },
    { path: "/disclaimer", priority: 0.5, freq: "monthly" as const },
  ];

  const now = new Date();
  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
