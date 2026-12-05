export type FunnelEventName =
  | "landing_page_view"
  | "shop_now_click"
  | "checkout_visit"
  | "checkout_initiated"
  | "order_completed"
  | "payment_success"
  | "payment_failure";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export const CONSENT_STORAGE_KEY = "sb_analytics_consent";

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(CONSENT_STORAGE_KEY) === "granted";
}

export function trackEvent(
  eventName: FunnelEventName,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;
  if (!hasAnalyticsConsent()) return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
    if (typeof window.fbq === "function") {
      const fbMap: Record<FunnelEventName, string> = {
        landing_page_view: "ViewContent",
        shop_now_click: "AddToCart",
        checkout_visit: "InitiateCheckout",
        checkout_initiated: "InitiateCheckout",
        order_completed: "Purchase",
        payment_success: "Purchase",
        payment_failure: "PaymentFailure",
      };
      window.fbq("trackCustom", eventName, params || {});
      if (fbMap[eventName] !== "PaymentFailure") {
        window.fbq("track", fbMap[eventName], params || {});
      }
    }
  } catch {
    // Analytics must never interrupt user actions
  }
}
