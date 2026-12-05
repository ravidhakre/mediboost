import { z } from "zod";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "./types";

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

export const indianMobileSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s\-+]/g, "").replace(/^91(?=\d{10}$)/, ""))
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: "Please enter a valid 10-digit Indian mobile number starting with 6-9.",
  });

export const indianPincodeSchema = z
  .string()
  .trim()
  .refine((val) => /^[1-9]\d{5}$/.test(val), {
    message: "Please enter a valid 6-digit Indian PIN code.",
  });

export const checkoutSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(128),
  productSlug: z.string().trim().min(1).max(120).optional(),
  quantity: z.coerce.number().int().min(1, "Minimum quantity is 1").max(10, "Maximum quantity per order is 10"),
  paymentMethod: z.enum(["cod", "prepaid", "partial"]),
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Name is too long."),
  customerMobile: indianMobileSchema,
  customerEmail: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Please enter a valid email address or leave it blank.",
    }),
  addressHouse: z
    .string()
    .trim()
    .min(1, "Please enter your house / flat / building number.")
    .max(150),
  addressStreet: z
    .string()
    .trim()
    .min(3, "Please enter your street, locality, or area.")
    .max(200),
  addressLandmark: z.string().trim().max(150).optional().default(""),
  addressCity: z.string().trim().min(2, "Please enter your city.").max(80),
  addressState: z.string().trim().min(2, "Please select your state.").max(80),
  addressPincode: indianPincodeSchema,
});

export type CheckoutFormInput = z.infer<typeof checkoutSchema>;

export const trackOrderSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, "Please enter a valid Order ID.")
    .max(40),
  mobile: indianMobileSchema,
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  mobile: indianMobileSchema,
  email: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Please enter a valid email address.",
    }),
  subject: z.string().trim().min(3, "Please enter a subject.").max(150),
  orderNumber: z.string().trim().max(40).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters in your message.")
    .max(2000),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email."),
  password: z.string().min(6, "Enter your password.").max(128),
});

export const productInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  name: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(200).optional().default(""),
  category: z.enum(["combo", "individual"]),
  shortDescription: z.string().trim().max(400).optional().default(""),
  description: z.string().trim().min(5).max(3000),
  quantityLabel: z.string().trim().max(120).optional().default(""),
  packDuration: z.string().trim().max(80).optional().default("1 Month"),
  ingredients: z.string().trim().max(2000).optional().default(""),
  usageInstructions: z.string().trim().max(2000).optional().default(""),
  imageUrl: z.string().trim().min(1).max(400),
  mrp: z.coerce.number().positive("MRP must be greater than 0").max(1000000),
  discountPercent: z.coerce.number().min(0).max(95),
  stock: z.coerce.number().int().min(0).max(1000000),
  isVisible: z.boolean().default(true),
  isFeaturedCombo: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

export const pricingSettingsSchema = z.object({
  mrp: z.coerce.number().positive().max(1000000),
  sellingPrice: z.coerce.number().positive().max(1000000).optional(),
  discountPercent: z.coerce.number().min(0).max(95),
  offerBanner: z.string().trim().min(2).max(200),
  promoStrip: z.string().trim().min(2).max(240),
  promotionalText: z.string().trim().max(240).optional().default(""),
  offerActive: z.boolean(),
  comboProductSlug: z.string().trim().min(1).max(120),
});

export const paymentSettingsSchema = z.object({
  codEnabled: z.boolean(),
  prepaidEnabled: z.boolean(),
  partialEnabled: z.boolean(),
  prepaidDiscountPercent: z.coerce.number().min(0).max(80).default(18),
  partialDiscountPercent: z.coerce.number().min(0).max(80).default(10),
  partialAdvanceType: z.enum(["fixed", "percentage"]),
  partialAdvanceValue: z.coerce.number().positive().max(100000),
  partialMinAdvance: z.coerce.number().positive().max(100000),
  remainingCollectionMethod: z.string().trim().min(3).max(300),
  codNote: z.string().trim().max(300).optional().default(""),
});

export const adminOrderUpdateSchema = z.object({
  orderStatus: z.enum(ORDER_STATUSES as [string, ...string[]]).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES as [string, ...string[]]).optional(),
  courierName: z.string().trim().max(100).optional(),
  trackingNumber: z.string().trim().max(120).optional(),
  trackingUrl: z.string().trim().max(400).optional(),
  estimatedDelivery: z.string().trim().max(100).optional(),
  adminNotes: z.string().trim().max(1000).optional(),
  refundStatus: z.string().trim().max(100).optional(),
  refundAmount: z.coerce.number().min(0).optional(),
  statusNote: z.string().trim().max(300).optional(),
});

export const faqInputSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const policyUpdateSchema = z.object({
  title: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(300).optional().default(""),
  contentMarkdown: z.string().trim().min(20).max(30000),
  metaDescription: z.string().trim().max(320).optional().default(""),
});

export const verifiedReviewSchema = z.object({
  orderNumber: z.string().trim().toUpperCase().min(4).max(40),
  mobile: indianMobileSchema,
  customerName: z.string().trim().min(2).max(80),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Please share at least 10 characters.").max(1000),
});
