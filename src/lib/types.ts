export type ProductCategory = "combo" | "individual";

export interface Product {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  shortDescription: string;
  description: string;
  quantityLabel: string;
  packDuration: string;
  ingredients: string;
  usageInstructions: string;
  imageUrl: string;
  mrpPaisa: number;
  discountPercent: number;
  sellingPricePaisa: number;
  stock: number;
  isVisible: boolean;
  isFeaturedCombo: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PricingSettings {
  mrp: number; // e.g., 3179
  discountPercent: number; // e.g., 70
  offerBanner: string;
  promoStrip: string;
  promotionalText: string;
  offerActive: boolean;
  comboProductSlug: string;
}

export type PartialAdvanceType = "fixed" | "percentage";

export interface PaymentSettings {
  codEnabled: boolean;
  prepaidEnabled: boolean;
  partialEnabled: boolean;
  partialAdvanceType: PartialAdvanceType;
  partialAdvanceValue: number; // rupees if fixed, percent if percentage
  partialMinAdvance: number; // rupees minimum advance
  remainingCollectionMethod: string;
  codNote: string;
}

export interface HeroSettings {
  label: string;
  heading: string;
  subheading: string;
  imageUrl: string;
  badgeText: string;
  ribbonText: string;
  primaryCta: string;
  secondaryCta: string;
  features: string[];
}

export interface PromoBannerItem {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  theme: "forest" | "emerald" | "charcoal" | "warm";
  imageUrl: string;
}

export interface BenefitItem {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface HowToUseStep {
  stepNumber: number;
  title: string;
  description: string;
  note: string;
}

export interface AboutSettings {
  heading: string;
  body: string;
  extendedBody: string;
  imageUrl: string;
  values: Array<{ title: string; description: string }>;
}

export interface ContactSettings {
  brandLegalName: string;
  supportEmail: string;
  supportPhone: string;
  supportHours: string;
  registeredAddress: string;
  gstNumber: string;
  licenceDetails: string;
  manufacturerDetails: string;
  grievanceOfficerName: string;
  grievanceOfficerEmail: string;
  grievanceOfficerPhone: string;
}

export interface FooterSettings {
  description: string;
  copyrightText: string;
  businessNotice: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  whatsappLabel: string;
}

export interface AnalyticsSettings {
  gaMeasurementId: string;
  metaPixelId: string;
  consentBannerEnabled: boolean;
}

export interface SiteSettingsBundle {
  pricing: PricingSettings;
  payment: PaymentSettings;
  hero: HeroSettings;
  banners: PromoBannerItem[];
  benefits: BenefitItem[];
  howToUse: HowToUseStep[];
  about: AboutSettings;
  contact: ContactSettings;
  footer: FooterSettings;
  analytics: AnalyticsSettings;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  sortOrder: number;
  isVisible: boolean;
  updatedAt: string;
}

export interface PolicyPage {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  contentMarkdown: string;
  metaDescription: string;
  updatedAt: string;
}

export type PaymentMethod = "cod" | "prepaid" | "partial";

export type PaymentStatus =
  | "Pending"
  | "Paid"
  | "Partially Paid"
  | "Failed"
  | "Refunded";

export type OrderStatus =
  | "Pending Confirmation"
  | "Confirmed"
  | "Processing"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Refunded";

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending Confirmation",
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Refunded",
];

export const PAYMENT_STATUSES: PaymentStatus[] = [
  "Pending",
  "Paid",
  "Partially Paid",
  "Failed",
  "Refunded",
];

export interface OrderRecord {
  id: number;
  orderNumber: string;
  idempotencyKey: string;
  productId: number;
  productName: string;
  productImage: string;
  quantity: number;
  unitMrpPaisa: number;
  discountPercent: number;
  unitSellingPaisa: number;
  totalMrpPaisa: number;
  totalSellingPaisa: number;
  totalSavingsPaisa: number;
  paymentMethod: PaymentMethod;
  advanceRequiredPaisa: number;
  amountPaidPaisa: number;
  remainingBalancePaisa: number;
  remainingCollectionMethod: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  addressHouse: string;
  addressStreet: string;
  addressLandmark: string;
  addressCity: string;
  addressState: string;
  addressPincode: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl: string;
  estimatedDelivery: string;
  adminNotes: string;
  refundStatus: string;
  refundAmountPaisa: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: number;
  orderId: number;
  orderNumber: string;
  gateway: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature: string;
  idempotencyKey: string;
  paymentType: "prepaid" | "partial_advance" | "refund";
  amountPaisa: number;
  currency: string;
  status: "created" | "pending" | "verified" | "failed" | "refunded";
  verifiedVia: string;
  rawPayload: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStatusHistoryItem {
  id: number;
  orderId: number;
  status: string;
  note: string;
  changedBy: string;
  createdAt: string;
}

export interface CustomerReview {
  id: number;
  orderNumber: string;
  customerName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface AuditLogRecord {
  id: number;
  adminId: number | null;
  adminEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  detailsJson: string;
  ipAddress: string;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: "super_admin" | "manager" | "support";
  isActive: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalOrders: number;
  todayOrders: number;
  totalRevenuePaisa: number;
  collectedRevenuePaisa: number;
  outstandingBalancePaisa: number;
  pendingOrders: number;
  deliveredOrders: number;
  codOrders: number;
  prepaidOrders: number;
  partialOrders: number;
}
