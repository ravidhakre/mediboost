import { computeDiscountPercent } from "./pricing";
import type { SiteSettingsBundle } from "./types";

const DEFAULT_MRP = 4650;
const DEFAULT_SELLING_PRICE = 1850;
const DEFAULT_DISCOUNT_PERCENT = computeDiscountPercent(
  DEFAULT_MRP,
  DEFAULT_SELLING_PRICE
); // 60.22%

export const DEFAULT_SITE_SETTINGS: SiteSettingsBundle = {
  pricing: {
    mrp: DEFAULT_MRP,
    sellingPrice: DEFAULT_SELLING_PRICE,
    discountPercent: DEFAULT_DISCOUNT_PERCENT,
    offerBanner: `LIMITED TIME OFFER – ${DEFAULT_DISCOUNT_PERCENT}% OFF`,
    promoStrip:
      "Complete Monthly Combo ₹1,850 | Extra 18% OFF on Full Prepaid | ₹100 Booking + 10% OFF on Partial COD",
    promotionalText: "Special Offer on Stamina Boost Monthly Combo",
    offerActive: true,
    comboProductSlug: "stamina-boost-monthly-combo",
  },
  payment: {
    codEnabled: true,
    prepaidEnabled: true,
    partialEnabled: true,
    prepaidDiscountPercent: 18,
    partialDiscountPercent: 10,
    partialAdvanceType: "fixed",
    partialAdvanceValue: 100,
    partialMinAdvance: 100,
    remainingCollectionMethod:
      "Pay ₹100 online booking amount today and pay the remaining balance via Cash on Delivery upon delivery.",
    codNote:
      "Pay the full ₹1,850 order amount via Cash on Delivery upon delivery (no additional online discount).",
  },
  hero: {
    label: "MEN'S WELLNESS COMBO",
    heading: "Make Your Wellness a Priority with Stamina Boost",
    subheading:
      "Discover a thoughtfully designed monthly wellness combo featuring Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules in one convenient pack.",
    imageUrl: "/images/hero-combo.jpg",
    badgeText: `${DEFAULT_DISCOUNT_PERCENT}% OFF`,
    ribbonText: `LIMITED TIME OFFER – ${DEFAULT_DISCOUNT_PERCENT}% OFF + UP TO EXTRA 18% OFF ONLINE`,
    primaryCta: "SHOP NOW",
    secondaryCta: "EXPLORE THE COMBO",
    features: [
      "Complete Monthly Combo",
      "Three Distinct Wellness Formats",
      "Extra 18% OFF on Full Prepaid",
      "₹100 Booking + 10% OFF Partial COD",
    ],
  },
  banners: [
    {
      id: "banner-1",
      eyebrow: `${DEFAULT_DISCOUNT_PERCENT}% OFF COMBO`,
      title: "Special Offer on Stamina Boost Monthly Combo",
      subtitle:
        "MRP ₹4,650 now at ₹1,850—plus unlock an extra 18% OFF on full online payment or 10% OFF with ₹100 booking.",
      ctaText: "SHOP MONTHLY COMBO",
      ctaHref: "/checkout",
      theme: "forest",
      imageUrl: "/images/promo-banner-visual.jpg",
    },
    {
      id: "banner-2",
      eyebrow: "YOUR COMPLETE MONTHLY WELLNESS COMBO",
      title: "Vigor Oil + Prana Blend + Ojas Capsules",
      subtitle:
        "Three complementary product formats thoughtfully packed together for a streamlined monthly routine.",
      ctaText: "EXPLORE THE COMBO",
      ctaHref: "/#our-combo",
      theme: "emerald",
      imageUrl: "/images/combo-pack.jpg",
    },
    {
      id: "banner-3",
      eyebrow: "DISCOVER STAMINA BOOST",
      title: "Explore Our Complete Combo Pack",
      subtitle:
        "Review clear product descriptions, packaging details, and verified manufacturer guidance before ordering.",
      ctaText: "VIEW PRICING & OFFER",
      ctaHref: "/#pricing-offer",
      theme: "charcoal",
      imageUrl: "/images/about-brand.jpg",
    },
    {
      id: "banner-4",
      eyebrow: "SAVE MORE AT CHECKOUT",
      title: "Choose Your Preferred Payment Method",
      subtitle:
        "Full Prepaid gets 18% extra OFF (₹1,517), Partial Payment gets 10% extra OFF (₹100 booking + ₹1,565 COD), or pay ₹1,850 on COD.",
      ctaText: "PROCEED TO CHECKOUT",
      ctaHref: "/checkout",
      theme: "warm",
      imageUrl: "/images/hero-combo.jpg",
    },
  ],
  benefits: [
    {
      id: "benefit-1",
      icon: "package",
      title: "Complete Monthly Combo",
      description:
        "Receive Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules together in one unified 1-month pack.",
    },
    {
      id: "benefit-2",
      icon: "layers",
      title: "Multiple Product Formats",
      description:
        "Designed across three distinct formats—topical oil, herbal powder blend, and daily capsules—for structured lifestyle habits.",
    },
    {
      id: "benefit-3",
      icon: "calendar",
      title: "Convenient Wellness Routine",
      description:
        "Organized for simple monthly upkeep with clear product labelling and straightforward usage documentation.",
    },
    {
      id: "benefit-4",
      icon: "shield",
      title: "Quality-Focused Product Information",
      description:
        "Transparent pricing, honest product presentation, and verified manufacturer usage guidance without exaggerated claims.",
    },
    {
      id: "benefit-5",
      icon: "truck",
      title: "Convenient Home Delivery",
      description:
        "Discreet, securely packed doorstep delivery across serviceable Indian PIN codes with order tracking updates.",
    },
    {
      id: "benefit-6",
      icon: "credit-card",
      title: "Flexible Payment Savings",
      description:
        "Choose Cash on Delivery (₹1,850), ₹100 Booking Partial Payment (extra 10% OFF), or Full Prepaid (extra 18% OFF).",
    },
  ],
  howToUse: [
    {
      stepNumber: 1,
      title: "Explore Your Combo",
      description:
        "Unbox your Stamina Boost Monthly Combo and verify all three sealed units—Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules—along with the outer pack leaflet.",
      note: "Check tamper-evident seals and manufacturing/batch details printed on each unit.",
    },
    {
      stepNumber: 2,
      title: "Read Verified Product Instructions",
      description:
        "Carefully read the official ingredient list, safety cautions, and storage directions printed on the physical product packaging before first use.",
      note: "Do not rely on unverified third-party advice; follow only printed label guidance.",
    },
    {
      stepNumber: 3,
      title: "Follow Manufacturer's Recommended Usage",
      description:
        "Use each product strictly as directed on the manufacturer's label or as advised by a qualified healthcare professional if you have pre-existing conditions.",
      note: "Store in a cool, dry place away from direct sunlight and out of reach of children.",
    },
  ],
  about: {
    heading: "About Stamina Boost",
    body: "Stamina Boost is a men's wellness brand focused on providing thoughtfully presented wellness products in convenient combo packs. Our monthly combo brings together Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules in one convenient package.",
    extendedBody:
      "We believe modern men's wellness begins with clarity, honest pricing, and respect for the customer. Every detail of the Stamina Boost Monthly Combo is built around straightforward ordering, transparent pricing, and clear communication from checkout to doorstep delivery.",
    imageUrl: "/images/about-brand.jpg",
    values: [
      {
        title: "Thoughtful Presentation",
        description:
          "Three distinct product formats brought together in one cohesive monthly combo.",
      },
      {
        title: "Transparent Pricing",
        description:
          "Clear MRP, auto-calculated discount percentage, exact offer price, and online payment savings shown at every step.",
      },
      {
        title: "Honest Communication",
        description:
          "No exaggerated promises—just clear product details, policies, and responsive customer support.",
      },
    ],
  },
  contact: {
    brandLegalName: "[INSERT REGISTERED LEGAL ENTITY / COMPANY NAME]",
    supportEmail: "[INSERT SUPPORT EMAIL, e.g. support@yourdomain.in]",
    supportPhone: "[INSERT CUSTOMER SUPPORT PHONE NUMBER]",
    supportHours: "[INSERT SUPPORT HOURS, e.g. Mon–Sat, 10:00 AM – 6:00 PM IST]",
    registeredAddress:
      "[INSERT REGISTERED BUSINESS ADDRESS, CITY, STATE, PIN CODE, INDIA]",
    gstNumber: "[INSERT GSTIN IF APPLICABLE]",
    licenceDetails:
      "[INSERT APPLICABLE PRODUCT CLASSIFICATION & FSSAI / AYUSH / COSMETIC LICENCE NUMBERS ONCE VERIFIED]",
    manufacturerDetails:
      "[INSERT LICENSED MANUFACTURER / MARKETER NAME & ADDRESS AS PRINTED ON PACKAGING]",
    grievanceOfficerName: "[INSERT GRIEVANCE OFFICER FULL NAME]",
    grievanceOfficerEmail: "[INSERT GRIEVANCE OFFICER EMAIL]",
    grievanceOfficerPhone: "[INSERT GRIEVANCE OFFICER PHONE NUMBER]",
  },
  footer: {
    description:
      "A men's wellness brand offering thoughtfully presented Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules together in one convenient Monthly Combo Pack.",
    copyrightText:
      "© 2026 STAMINA BOOST. All rights reserved. Operated by [INSERT REGISTERED LEGAL ENTITY NAME].",
    businessNotice:
      "Conceptual product packaging shown until final verified manufacturer labels and regulatory licence numbers are published. Product details are editable via the admin panel.",
    instagramUrl: "#",
    facebookUrl: "#",
    youtubeUrl: "#",
    whatsappLabel: "[INSERT OFFICIAL WHATSAPP SUPPORT LINK]",
  },
  analytics: {
    gaMeasurementId: "",
    metaPixelId: "",
    consentBannerEnabled: true,
  },
};

export const DEFAULT_PRODUCTS = [
  {
    slug: "stamina-boost-monthly-combo",
    name: "STAMINA BOOST COMPLETE MONTHLY COMBO",
    subtitle: "Vigor Botanical Oil + Prana Herbal Blend + Ojas Daily Capsules (1 Month Pack)",
    category: "combo" as const,
    shortDescription:
      "Complete 1-month men's wellness combo combining Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules in one convenient pack.",
    description:
      "The Stamina Boost Complete Monthly Combo brings together three distinct product formats—Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules—into one streamlined 1-month package with transparent pricing and extra savings on online checkout.",
    quantityLabel: "3-Unit Monthly Pack (Vigor Oil + Prana Blend + Ojas Capsules)",
    packDuration: "1 Month",
    ingredients:
      "[EDITABLE PLACEHOLDER: Verified ingredients for Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules will be updated here directly from the approved manufacturer product labels before launch.]",
    usageInstructions:
      "[EDITABLE PLACEHOLDER: Follow the manufacturer's verified usage directions printed on each unit inside the Complete Monthly Combo pack.]",
    imageUrl: "/images/combo-pack.jpg",
    mrp: DEFAULT_MRP,
    sellingPrice: DEFAULT_SELLING_PRICE,
    discountPercent: DEFAULT_DISCOUNT_PERCENT,
    stock: 250,
    isVisible: true,
    isFeaturedCombo: true,
    sortOrder: 0,
  },
  {
    slug: "vigor-botanical-oil",
    name: "Vigor Botanical Oil",
    subtitle: "Men's Wellness Oil • Part of the Monthly Combo",
    category: "individual" as const,
    shortDescription:
      "A thoughtfully packaged topical botanical oil included in the Monthly Combo pack.",
    description:
      "Vigor Botanical Oil is presented in a dark forest-green glass bottle engineered to protect formulation integrity and fit neatly into a daily personal wellness routine.",
    quantityLabel: "[INSERT NET VOLUME, e.g. Verified on Pack]",
    packDuration: "1 Month",
    ingredients:
      "[EDITABLE PLACEHOLDER: Verified oil ingredients as printed on the official manufacturer label.]",
    usageInstructions:
      "[EDITABLE PLACEHOLDER: For external/recommended usage strictly as printed on the product bottle label.]",
    imageUrl: "/images/product-oil.jpg",
    mrp: 1550,
    sellingPrice: 620,
    discountPercent: 60,
    stock: 250,
    isVisible: true,
    isFeaturedCombo: false,
    sortOrder: 1,
  },
  {
    slug: "prana-herbal-blend",
    name: "Prana Herbal Blend",
    subtitle: "Herbal Wellness Powder • Part of the Monthly Combo",
    category: "individual" as const,
    shortDescription:
      "A convenient daily herbal powder blend included inside the Monthly Combo pack.",
    description:
      "Prana Herbal Blend comes in a sealed dark green container with an easy-grip vibrant orange lid, built to keep your monthly wellness routine organized and accessible.",
    quantityLabel: "[INSERT NET WEIGHT, e.g. Verified on Pack]",
    packDuration: "1 Month",
    ingredients:
      "[EDITABLE PLACEHOLDER: Verified herbal powder ingredients as printed on the official manufacturer container label.]",
    usageInstructions:
      "[EDITABLE PLACEHOLDER: Follow the verified preparation and usage instructions printed on the container label.]",
    imageUrl: "/images/product-powder.jpg",
    mrp: 1550,
    sellingPrice: 615,
    discountPercent: 60.32,
    stock: 250,
    isVisible: true,
    isFeaturedCombo: false,
    sortOrder: 2,
  },
  {
    slug: "ojas-daily-capsules",
    name: "Ojas Daily Capsules",
    subtitle: "Wellness Capsules • Part of the Monthly Combo",
    category: "individual" as const,
    shortDescription:
      "Easy-to-carry capsule format included in the Monthly Combo pack.",
    description:
      "Ojas Daily Capsules are packed in a protective dark forest-green apothecary bottle, making them convenient for structured everyday routines at home or while travelling.",
    quantityLabel: "[INSERT CAPSULE COUNT, e.g. Verified on Pack]",
    packDuration: "1 Month",
    ingredients:
      "[EDITABLE PLACEHOLDER: Verified capsule composition as printed on the official manufacturer bottle label.]",
    usageInstructions:
      "[EDITABLE PLACEHOLDER: Follow the verified recommended usage printed on the bottle label or consult a qualified professional.]",
    imageUrl: "/images/product-capsules.jpg",
    mrp: 1550,
    sellingPrice: 615,
    discountPercent: 60.32,
    stock: 250,
    isVisible: true,
    isFeaturedCombo: false,
    sortOrder: 3,
  },
];

export const DEFAULT_FAQS = [
  {
    question: "What is included in the Stamina Boost Monthly Combo?",
    answer:
      "The Stamina Boost Complete Monthly Combo includes three distinct product formats together in one 1-month pack: Vigor Botanical Oil, Prana Herbal Blend (Powder), and Ojas Daily Capsules.",
    sortOrder: 1,
  },
  {
    question: "Which products are included?",
    answer:
      "Each combo pack contains three individual units: (1) Vigor Botanical Oil, (2) Prana Herbal Blend, and (3) Ojas Daily Capsules. Exact net quantities and verified ingredients are printed on the physical product packaging.",
    sortOrder: 2,
  },
  {
    question: "What is the price of the monthly combo?",
    answer:
      "The MRP of the Stamina Boost Complete Monthly Combo is ₹4,650. With the active 60.22% combo discount, the base offer price is ₹1,850 (saving ₹2,800). You can save even more at checkout: pay ₹1,517 with Full Prepaid (extra 18% OFF) or ₹1,665 with Partial Payment (extra 10% OFF, ₹100 booking online + ₹1,565 Cash on Delivery).",
    sortOrder: 3,
  },
  {
    question: "How much discount is available?",
    answer:
      "You get 60.22% OFF on the ₹4,650 MRP (base offer price ₹1,850). Additionally, Full Prepaid online payment unlocks an extra 18% discount (₹1,517 total) and Partial Payment unlocks an extra 10% discount (₹1,665 total with ₹100 online booking).",
    sortOrder: 4,
  },
  {
    question: "How can I place an order?",
    answer:
      "Click any 'Shop Now' or 'Buy Monthly Combo' button to go to our dedicated checkout page (/checkout). Select your quantity, enter your delivery details with a valid Indian mobile number and PIN code, choose your preferred payment method (Full Prepaid, ₹100 Partial Booking, or Cash on Delivery), and click 'Place My Order'.",
    sortOrder: 5,
  },
  {
    question: "Is Cash on Delivery available?",
    answer:
      "Yes, Cash on Delivery (COD) is available at the standard offer price of ₹1,850 per combo on serviceable PIN codes. COD orders are created with Pending Confirmation status and Payment Status as Pending, and you pay upon delivery.",
    sortOrder: 6,
  },
  {
    question: "Can I pay partially?",
    answer:
      "Yes! With Partial Payment, you receive an extra 10% discount on the ₹1,850 offer price (making the order total ₹1,665). You pay only ₹100 booking amount online to confirm your order, and pay the remaining ₹1,565 via Cash on Delivery when your pack arrives. Once verified, your order is marked 'Partially Paid'.",
    sortOrder: 7,
  },
  {
    question: "How can I track my order?",
    answer:
      "Visit our Order Tracking page (/track-order) and enter your unique Order ID along with the 10-digit mobile number used during checkout. You can view your order status, payment status, remaining COD balance, and courier tracking details.",
    sortOrder: 8,
  },
  {
    question: "What is the delivery timeline?",
    answer:
      "Orders are typically confirmed and dispatched within [INSERT DISPATCH TIME, e.g. 1–2 business days] and delivered across serviceable Indian PIN codes within [INSERT DELIVERY TIMELINE, e.g. 3–7 business days] depending on your location. Please review our Shipping & Delivery Policy for complete details.",
    sortOrder: 9,
  },
  {
    question: "What is the return and refund policy?",
    answer:
      "Because wellness products are personal-care/consumable items, unopened and tamper-free items or verified damaged/wrong deliveries are eligible for review as detailed in our Return & Refund Policy (/return-refund-policy). Approved refunds for prepaid or ₹100 partial booking amounts are processed back to the original payment method within the stated banking timelines.",
    sortOrder: 10,
  },
  {
    question: "How can I contact customer support?",
    answer:
      "You can reach our dedicated customer support team through the Contact Us page (/contact) or using the verified support email and phone details listed in the Contact section during support hours.",
    sortOrder: 11,
  },
];

export const DEFAULT_POLICIES = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    subtitle:
      "How STAMINA BOOST collects, uses, stores, and protects your personal information.",
    metaDescription:
      "Read the STAMINA BOOST Privacy Policy covering order data, payment security, cookies, and customer rights under Indian data protection standards.",
    contentMarkdown: `## 1. Introduction

This Privacy Policy describes how **[INSERT REGISTERED LEGAL ENTITY NAME]** ("STAMINA BOOST", "we", "us", or "our") collects, uses, processes, and safeguards personal information when you visit our website or place an order for our products. We are committed to handling personal data responsibly in alignment with applicable Indian laws, including the Information Technology Act, 2000 (and applicable rules) and the Digital Personal Data Protection Act, 2023 as implemented.

## 2. Information We Collect

When you browse our website or place an order, we may collect:
- **Identity & Contact Information:** Full name, 10-digit mobile number, and optional email address.
- **Delivery Information:** House/building number, street/area, landmark, city, state, and 6-digit PIN code.
- **Order & Transaction Information:** Order ID, selected products, quantity, payment method (COD, Prepaid, or Partial Payment), payment status, and gateway transaction references.
- **Customer Support Communications:** Messages submitted via our Contact Us form or support channels.
- **Technical & Consent-Based Analytics Data:** Basic device/browser data and, only where enabled and permitted by your preferences, analytics events.

**Important Payment Security Note:** We do **not** store your credit/debit card numbers, CVV, UPI PIN, or net-banking passwords on our servers. Online payments are processed through our configured third-party payment gateway provider over encrypted connections.

## 3. How We Use Your Information

We use your personal information strictly for legitimate business purposes:
- Processing, confirming, packing, and shipping your orders.
- Verifying prepaid and partial advance booking payments and preventing duplicate or fraudulent transactions.
- Providing order status updates and enabling secure Order Tracking via your Order ID and mobile number.
- Responding to customer support requests, cancellation requests, and refund inquiries.
- Complying with legal, tax, accounting, and consumer protection obligations in India.

## 4. Data Sharing and Third Parties

We do not sell your personal data. We share only the minimum necessary details with:
- **Logistics & Courier Partners:** Name, delivery address, PIN code, and phone number to fulfill doorstep delivery.
- **Payment Gateway Partners:** Order reference and payable amount to securely process Prepaid and Partial Payment transactions.
- **Legal / Regulatory Authorities:** Only when required by applicable law or valid legal process.

## 5. Data Retention & Security

We implement reasonable technical and organizational security controls—including encrypted connections, server-side validation, hashed admin credentials, and access controls—to protect your records. Order and invoicing records are retained only as long as required to fulfill customer support, dispute resolution, and statutory Indian tax/accounting obligations.

## 6. Cookies & Analytics

Essential cookies are used to keep the website functional and secure. Optional analytics scripts (such as Google Analytics or Meta Pixel, if configured) respect user consent preferences displayed on the website.

## 7. Your Rights & Grievance Redressal

You may request access to, correction of, or deletion of your personal contact details (subject to statutory retention requirements for completed orders) by contacting our Grievance Officer:

- **Entity Name:** [INSERT REGISTERED LEGAL ENTITY NAME]
- **Grievance Officer:** [INSERT GRIEVANCE OFFICER FULL NAME]
- **Email:** [INSERT GRIEVANCE OFFICER EMAIL]
- **Phone:** [INSERT GRIEVANCE OFFICER PHONE NUMBER]
- **Address:** [INSERT REGISTERED BUSINESS ADDRESS]

*Last updated: Editable from the STAMINA BOOST Admin Panel.*`,
  },
  {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    subtitle:
      "Clear terms governing website usage, orders, pricing, payments, and customer obligations.",
    metaDescription:
      "Review the Terms & Conditions for purchasing STAMINA BOOST wellness products in India, including pricing, COD, prepaid, and partial payment rules.",
    contentMarkdown: `## 1. Acceptance of Terms

By accessing or placing an order on the STAMINA BOOST website operated by **[INSERT REGISTERED LEGAL ENTITY NAME]**, you agree to be bound by these Terms & Conditions, along with our Privacy Policy, Shipping & Delivery Policy, Cancellation Policy, Return & Refund Policy, and Disclaimer.

## 2. Eligibility & Product Information

- You must be at least 18 years of age and legally capable of entering into a binding contract under the Indian Contract Act, 1872 to place an order.
- Product images shown on the website may include conceptual packaging until final verified manufacturer labels are uploaded. Always review the actual printed packaging for verified ingredients, net quantity, batch number, and manufacturer details upon receipt.
- STAMINA BOOST products (Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules) are presented as men's wellness lifestyle products. We make no medical, diagnostic, therapeutic, or guaranteed performance claims.

## 3. Pricing, MRP & Discounts

- All prices are displayed in Indian Rupees (INR / ₹) and are calculated dynamically on our servers from the active MRP and offer price.
- Base combo pricing (MRP ₹4,650, Offer Price ₹1,850, auto-calculated 60.22% OFF, savings ₹2,800) and payment-method additional discounts are enforced identically on the server across checkout, order confirmation, and order tracking.
- We reserve the right to update MRP, promotional discounts, or offer availability prospectively; any confirmed order is honored at the price locked at the time of order creation.

## 4. Payment Methods & Rules

### A. Cash on Delivery (COD)
- Available on eligible PIN codes at the base offer price (₹1,850 per combo, 0% additional online discount).
- Orders placed via COD are initially marked **Pending Confirmation** with Payment Status **Pending**.
- Customers must provide accurate address and reachable mobile contact details so our team or courier can confirm and complete delivery.

### B. Prepaid Online Payment (Extra 18% OFF)
- Full order amount after the configured 18% additional prepaid discount (₹1,517 per combo) is collected through our configured payment gateway.
- An order is marked **Paid** only after server-side signature or webhook verification from the payment gateway.

### C. Partial Payment (Extra 10% OFF + ₹100 Booking Online)
- Customers receive the configured 10% additional discount on the base offer price (₹1,665 per combo), pay the ₹100 booking amount online via our payment gateway, and pay the remaining ₹1,565 via Cash on Delivery upon delivery.
- After verified online booking payment, the order Payment Status is updated to **Partially Paid** (never marked as fully paid until the full balance is received).

## 5. Order Confirmation & Right to Refuse

Submission of an order constitutes an offer to purchase. We reserve the right to contact you for confirmation or cancel orders in cases of unserviceable PIN codes, suspected duplicate/fraudulent orders, incorrect contact details, or stock unavailability—with a full refund of any verified online payment collected.

## 6. Intellectual Property

All STAMINA BOOST brand marks, logos, product visuals, layouts, and original copy on this website belong to **[INSERT REGISTERED LEGAL ENTITY NAME]** and may not be copied or redistributed without prior written permission.

## 7. Governing Law & Dispute Resolution

These Terms & Conditions are governed by the laws of India, including the Consumer Protection Act, 2019 and Consumer Protection (E-Commerce) Rules, 2020. Any disputes shall be subject to the exclusive jurisdiction of competent courts at **[INSERT JURISDICTION CITY, STATE, INDIA]**.

## 8. Business & Grievance Contact

- **Legal Entity:** [INSERT REGISTERED LEGAL ENTITY NAME]
- **Registered Address:** [INSERT REGISTERED BUSINESS ADDRESS]
- **GSTIN (if applicable):** [INSERT GSTIN IF APPLICABLE]
- **Support Email:** [INSERT SUPPORT EMAIL]`,
  },
  {
    slug: "shipping-policy",
    title: "Shipping & Delivery Policy",
    subtitle:
      "Transparent dispatch timelines, pan-India serviceability, discreet packaging, and tracking.",
    metaDescription:
      "Learn about STAMINA BOOST shipping timelines, order dispatch, discreet packaging, COD delivery, and order tracking across India.",
    contentMarkdown: `## 1. Serviceable Locations

STAMINA BOOST ships across serviceable Indian PIN codes through trusted third-party courier and logistics partners. Delivery availability for specific PIN codes (including Cash on Delivery serviceability) depends on our courier partners' active coverage.

## 2. Order Confirmation & Dispatch Timeline

- **Prepaid & Partial Payment Orders:** Processed after server-verified payment confirmation and dispatched within **[INSERT DISPATCH TIMELINE, e.g. 1–2 business days]**.
- **Cash on Delivery (COD) Orders:** Confirmed via customer verification where applicable and dispatched within **[INSERT DISPATCH TIMELINE, e.g. 1–2 business days]**.
- Orders placed on Sundays or national/public holidays are processed on the next business day.

## 3. Estimated Delivery Timeline

- **Metro & Major Cities:** Typically **[INSERT TIMELINE, e.g. 3–5 business days]** from dispatch.
- **Rest of India / Remote PIN Codes:** Typically **[INSERT TIMELINE, e.g. 5–8 business days]** from dispatch.

*Note: Delivery timelines are estimates and may occasionally be affected by weather conditions, regional restrictions, festivals, or courier operational delays.*

## 4. Shipping Charges

Any applicable shipping or handling charges are clearly displayed at checkout prior to placing your order. No hidden fees are added after order confirmation.

## 5. Discreet & Protective Packaging

All STAMINA BOOST Monthly Combo orders are packed securely to protect bottles and containers during transit, using clean outer shipping packaging designed for customer privacy.

## 6. Order Tracking

Once dispatched, courier details and tracking information are updated on your order record. You can check live status anytime on our [Order Tracking](/track-order) page using your **Order ID** and registered **10-digit mobile number**.

## 7. Failed Delivery & Address Accuracy

Please ensure your House/Building Number, Street/Area, Landmark, City, State, PIN Code, and active 10-digit Mobile Number are accurate at checkout. If a shipment is returned to origin (RTO) due to unreachable phone number, incorrect address, or refusal at delivery, re-shipping or refund adjustments will be handled in accordance with our Cancellation and Return & Refund Policies.

## 8. Support

For delivery assistance, contact **[INSERT SUPPORT EMAIL]** or **[INSERT CUSTOMER SUPPORT PHONE NUMBER]** during **[INSERT SUPPORT HOURS]**.`,
  },
  {
    slug: "cancellation-policy",
    title: "Cancellation Policy",
    subtitle:
      "How and when you can cancel a STAMINA BOOST order and how refunds are processed.",
    metaDescription:
      "Understand STAMINA BOOST order cancellation windows before dispatch, COD cancellations, and refund rules for prepaid and partial payments.",
    contentMarkdown: `## 1. Cancellation Before Dispatch

You may request cancellation of your order **before it has been packed or handed over to our courier partner** (statuses: *Pending Confirmation*, *Confirmed*, or *Processing*).

To request cancellation, contact our customer support team immediately with your **Order ID** and registered **mobile number**:
- **Support Email:** [INSERT SUPPORT EMAIL]
- **Support Phone:** [INSERT CUSTOMER SUPPORT PHONE NUMBER]
- **Support Hours:** [INSERT SUPPORT HOURS]

## 2. Cancellation After Dispatch / Shipment

Once an order reaches **Packed**, **Shipped**, or **Out for Delivery** status, it can no longer be cancelled prior to transit completion. In such cases, please refer to our [Return & Refund Policy](/return-refund-policy) for guidance.

## 3. Refund on Approved Cancellations

- **Cash on Delivery (COD) Orders:** No online payment was collected; cancelled orders incur no charge.
- **Prepaid Orders:** If cancelled before dispatch, 100% of the verified amount paid is refunded to the original payment method within **[INSERT REFUND TIMELINE, e.g. 5–7 business days]** depending on your bank/payment provider.
- **Partial Payment Orders:** If cancelled before dispatch, the verified ₹100 booking amount paid online is refunded to the original payment source within **[INSERT REFUND TIMELINE, e.g. 5–7 business days]**.

## 4. Seller-Initiated Cancellations

STAMINA BOOST reserves the right to cancel an order if:
- The delivery PIN code is temporarily unserviceable.
- Required order confirmation cannot be completed for COD orders.
- Product stock becomes unexpectedly unavailable or an obvious technical pricing anomaly occurs.

In any seller-initiated cancellation where an online payment (Prepaid or Partial Booking) was already verified, a full refund of the paid amount will be initiated promptly to your original payment method.`,
  },
  {
    slug: "return-refund-policy",
    title: "Return & Refund Policy",
    subtitle:
      "Fair, transparent guidelines for damaged deliveries, wrong items, eligibility, and refund timelines.",
    metaDescription:
      "Read STAMINA BOOST's Return & Refund Policy for wellness combo packs, including eligibility, inspection process, and refund timelines.",
    contentMarkdown: `## 1. Hygiene & Wellness Product Return Eligibility

STAMINA BOOST products (Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules) fall under personal wellness categories where product safety and tamper-evident sealing are paramount. Accordingly, returns or replacements are eligible under the following conditions:
- You received a **physically damaged, leaking, or broken** product.
- You received an **incorrect or incomplete combo** (missing one of the three items).
- The product delivered is **expired or has a broken manufacturer seal** upon arrival.
- Unopened, unused combo packs with intact factory seals may be reviewed for return within **[INSERT RETURN WINDOW, e.g. 7 days]** of delivery, subject to quality inspection.

Opened, partially consumed, or unsealed products cannot be accepted for return due to hygiene and safety standards, unless there is a verified manufacturing defect or transit damage reported upon delivery.

## 2. How to Raise a Return or Replacement Request

Please report eligible issues within **[INSERT REPORTING WINDOW, e.g. 48 hours]** of delivery by contacting **[INSERT SUPPORT EMAIL]** or submitting a message on our [Contact Us](/contact) page with:
1. Your **Order ID** and registered mobile number.
2. Clear photos or a brief unboxing video showing the outer shipping label and the damaged/incorrect item(s).

## 3. Verification & Pickup

Our customer support team will review your request within **[INSERT REVIEW TIME, e.g. 1–2 business days]**. Once approved, we will arrange reverse pickup (where serviceable) or guide you on returning the unopened package.

## 4. Refund Processing & Timelines

Once the returned item passes verification (or immediately upon approval for verified transit damage where return pickup is not required):
- **Prepaid Orders:** Refunded to your original payment method (UPI/card/net-banking/wallet) within **[INSERT TIMELINE, e.g. 5–7 business days]** after approval.
- **Partial Payment Orders:** The verified online booking advance paid (or applicable refunded amount) is credited back to the original payment instrument within **[INSERT TIMELINE, e.g. 5–7 business days]**.
- **Cash on Delivery (COD) Orders:** Refunds for eligible paid COD orders are processed via bank transfer / UPI after collecting verified bank/UPI details from the registered customer within **[INSERT TIMELINE, e.g. 5–7 business days]**.

## 5. Non-Refundable / Deductions Notice

Any actual shipping charges or reverse logistics charges—only where explicitly applicable under non-defect returns—will be communicated clearly prior to refund settlement.

## 6. Contact for Refunds & Escalation

- **Support Email:** [INSERT SUPPORT EMAIL]
- **Grievance Officer:** [INSERT GRIEVANCE OFFICER FULL NAME] ([INSERT GRIEVANCE OFFICER EMAIL])`,
  },
  {
    slug: "disclaimer",
    title: "Disclaimer",
    subtitle:
      "Important product classification, informational, and regulatory disclosures for STAMINA BOOST.",
    metaDescription:
      "Read the official STAMINA BOOST Disclaimer regarding wellness product information, manufacturer usage labels, and regulatory verification.",
    contentMarkdown: `## 1. General Wellness Information Disclaimer

All content provided on the STAMINA BOOST website—including product descriptions, combo overviews, FAQs, and articles—is provided strictly for general informational and e-commerce purposes. Nothing on this website is intended to constitute medical advice, diagnosis, treatment, cure, or prevention of any disease or health condition.

## 2. No Unsupported Medical or Performance Claims

STAMINA BOOST is marketed as a men's wellness lifestyle combo pack (Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules). We do **not** claim or guarantee:
- Guaranteed sexual performance or permanent results.
- Cure, treatment, or prevention of medical or clinical conditions.
- Zero side effects for every individual.

Individual experiences with wellness products vary based on lifestyle, diet, overall health, and adherence to manufacturer instructions.

## 3. Consult a Qualified Professional

Always read the complete ingredient list, allergen notices, and usage instructions printed on the physical product packaging before use. Consult a qualified physician or registered healthcare practitioner before using any wellness or herbal product—especially if you have a medical condition, take prescription medication, or have known sensitivities.

## 4. Packaging, Ingredients & Regulatory Disclosures

- Visual renders and studio imagery shown on this website may represent conceptual packaging until final verified manufacturer labels are published.
- Actual product classification, applicable licences (**[INSERT APPLICABLE FSSAI / AYUSH / COSMETIC LICENCE NUMBERS ONCE VERIFIED]**), complete ingredient declarations, batch details, manufacturing/expiry dates, and manufacturer/marketer addresses (**[INSERT MANUFACTURER DETAILS]**) must be verified directly from the physical product label and updated in the website admin panel prior to commercial publication.

## 5. Limitation of Liability

To the maximum extent permitted under applicable Indian law, **[INSERT REGISTERED LEGAL ENTITY NAME]** shall not be liable for any improper use of products contrary to printed manufacturer instructions or for reliance on any unverified third-party statements outside this official website.`,
  },
];
