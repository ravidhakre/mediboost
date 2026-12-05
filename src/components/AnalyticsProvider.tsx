"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { CONSENT_STORAGE_KEY } from "@/lib/analytics";

interface AnalyticsProviderProps {
  gaMeasurementId?: string;
  metaPixelId?: string;
  consentBannerEnabled?: boolean;
}

export function AnalyticsProvider({
  gaMeasurementId,
  metaPixelId,
  consentBannerEnabled = true,
}: AnalyticsProviderProps) {
  const [consent, setConsent] = useState<"unknown" | "granted" | "denied">("unknown");

  useEffect(() => {
    const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (saved === "granted" || saved === "denied") {
      setConsent(saved);
    }
  }, []);

  const resolvedGa = gaMeasurementId || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
  const resolvedPixel = metaPixelId || process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
  const hasAnyTracker = Boolean(resolvedGa || resolvedPixel);

  const handleChoice = (choice: "granted" | "denied") => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    setConsent(choice);
  };

  return (
    <>
      {consent === "granted" && resolvedGa && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(resolvedGa)}`}
            strategy="afterInteractive"
          />
          <Script id="sb-ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${resolvedGa.replace(/'/g, "")}', { anonymize_ip: true });`}
          </Script>
        </>
      )}

      {consent === "granted" && resolvedPixel && (
        <Script id="sb-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js'); fbq('init', '${resolvedPixel.replace(/'/g, "")}'); fbq('track', 'PageView');`}
        </Script>
      )}

      {consentBannerEnabled && hasAnyTracker && consent === "unknown" && (
        <div
          role="dialog"
          aria-label="Cookie and privacy preferences"
          className="fixed bottom-16 left-4 right-4 z-40 mx-auto max-w-2xl rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-4 shadow-luxury sm:bottom-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-[#535C57]">
              We use essential storage for checkout security and optional analytics
              cookies to improve your experience. See our{" "}
              <a
                href="/privacy-policy"
                className="font-semibold text-[#073F30] underline decoration-[#F47718] underline-offset-2"
              >
                Privacy Policy
              </a>
              .
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleChoice("denied")}
                className="rounded-lg border border-[#E6DAC6] px-3 py-1.5 text-xs font-semibold text-[#252A27] transition hover:bg-[#FFF8ED]"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => handleChoice("granted")}
                className="rounded-lg bg-[#073F30] px-3.5 py-1.5 text-xs font-semibold text-[#FFF8ED] transition hover:bg-[#145B43]"
              >
                Accept Analytics
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
