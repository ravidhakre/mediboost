export type LanguageCode =
  | "en"
  | "hi"
  | "mr"
  | "ta"
  | "te"
  | "bn"
  | "gu"
  | "kn"
  | "ml"
  | "pa";

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  shortLabel: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", nativeName: "English", englishName: "English", shortLabel: "EN" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", shortLabel: "हिन्दी" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", shortLabel: "मराठी" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil", shortLabel: "தமிழ்" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu", shortLabel: "తెలుగు" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", shortLabel: "বাংলা" },
  { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", shortLabel: "ગુજરાતી" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada", shortLabel: "ಕನ್ನಡ" },
  { code: "ml", nativeName: "മലയാളം", englishName: "Malayalam", shortLabel: "മലയാളം" },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi", shortLabel: "ਪੰਜਾਬੀ" },
];

export interface TranslationStrings {
  promoStrip: string;
  nav: {
    home: string;
    about: string;
    combo: string;
    benefits: string;
    howToUse: string;
    faqs: string;
    contact: string;
    trackOrder: string;
    shopNow: string;
    language: string;
  };
  cta: {
    orderNow: string;
    buyNow: string;
    exploreCombo: string;
    getComboNow: string;
    proceedToCheckout: string;
    confirmOrder: string;
    stickySubtext: string;
    fastOrderNote: string;
  };
  hero: {
    label: string;
    heading: string;
    subheading: string;
    offerPrice: string;
    mrp: string;
    youSave: string;
    comboBadge: string;
    packTag: string;
    prepaidTag: string;
    partialTag: string;
    ribbon: string;
    features: [string, string, string, string];
  };
  comboSection: {
    badge: string;
    heading: string;
    subheading: string;
    all3Included: string;
    highlightBadge: string;
    highlightHeading: string;
    itemPrefix: string;
    quantityLabel: string;
    ingredientsLabel: string;
    usageLabel: string;
  };
  pricingSection: {
    badge: string;
    subheading: string;
    includedTitle: string;
    packDuration: string;
    originalMrp: string;
    comboDiscount: string;
    totalSavings: string;
    offerPriceCod: string;
    prepaidTitle: string;
    partialTitle: string;
    codTitle: string;
    codSubtitle: string;
    extraOff: string;
    bookingWord: string;
    codBalWord: string;
    trustLine: string;
  };
  benefitsSection: {
    badge: string;
    heading: string;
    subheading: string;
  };
  howToUseSection: {
    badge: string;
    heading: string;
    subheading: string;
    stepPrefix: string;
  };
  aboutSection: {
    badge: string;
    readMore: string;
  };
  trustSection: {
    badge: string;
    heading: string;
  };
  faqSection: {
    badge: string;
    heading: string;
    subheading: string;
    bottomTitle: string;
    contactSupport: string;
  };
  checkout: {
    backHome: string;
    title: string;
    secureBadge: string;
    comboDetailsTitle: string;
    comboDetailsSubtitle: string;
    whatsInside: string;
    packDurationTag: string;
    discreetPackingTag: string;
    panIndiaTag: string;
    step1Title: string;
    step1Subtitle: string;
    fullName: string;
    fullNamePh: string;
    mobile: string;
    mobilePh: string;
    emailOptional: string;
    house: string;
    housePh: string;
    street: string;
    streetPh: string;
    landmarkOptional: string;
    landmarkPh: string;
    city: string;
    cityPh: string;
    state: string;
    selectState: string;
    pincode: string;
    pincodePh: string;
    step2Title: string;
    step2Subtitle: string;
    prepaidCardTitle: string;
    prepaidBestValue: string;
    partialCardTitle: string;
    codCardTitle: string;
    discountedTotal: string;
    onlineBooking: string;
    remainingCod: string;
    orderSummary: string;
    qty: string;
    baseOfferPrice: string;
    finalOrderAmount: string;
    payNowBooking: string;
    remainingCodLabel: string;
    payableOnlineToday: string;
    payableAtDelivery: string;
    processing: string;
    placeMyOrder: string;
  };
  track: {
    badge: string;
    heading: string;
    subheading: string;
    orderIdLabel: string;
    mobileLabel: string;
    trackBtn: string;
    checking: string;
  };
  footer: {
    quickLinks: string;
    customerSupport: string;
    legalPolicies: string;
  };
}

const EN: TranslationStrings = {
  promoStrip:
    "Complete Monthly Combo ₹1,850 | Extra 18% OFF on Full Prepaid | ₹100 Booking + 10% OFF on Partial COD",
  nav: {
    home: "Home",
    about: "About Product",
    combo: "Our Combo",
    benefits: "Benefits",
    howToUse: "How to Use",
    faqs: "FAQs",
    contact: "Contact",
    trackOrder: "Track Order",
    shopNow: "ORDER NOW",
    language: "Language",
  },
  cta: {
    orderNow: "ORDER NOW",
    buyNow: "BUY NOW",
    exploreCombo: "SEE WHAT'S INSIDE",
    getComboNow: "ORDER MONTHLY COMBO",
    proceedToCheckout: "ORDER IN 1 MINUTE",
    confirmOrder: "CONFIRM MY ORDER",
    stickySubtext: "From ₹1,517 Online • ₹100 Booking • COD",
    fastOrderNote: "1-Minute Easy Order • Pan-India Delivery • Instant Order ID",
  },
  hero: {
    label: "COMPLETE 1-MONTH MEN'S WELLNESS COMBO",
    heading: "Make Your Wellness a Priority with Stamina Boost",
    subheading:
      "Get all 3 monthly wellness essentials—Vigor Botanical Oil, Prana Herbal Blend, and Ojas Daily Capsules—in one easy combo pack.",
    offerPrice: "Offer Price",
    mrp: "MRP",
    youSave: "You Save",
    comboBadge: "COMBO OFFER",
    packTag: "Complete 1-Month Combo (3 Sealed Units)",
    prepaidTag: "Full Prepaid (Extra 18% OFF):",
    partialTag: "Partial COD (Extra 10% OFF):",
    ribbon: "SPECIAL OFFER – 60.22% OFF + EXTRA 18% OFF ON PREPAID OR ₹100 BOOKING",
    features: [
      "3 Full-Size Products in 1 Pack",
      "Extra 18% OFF on Online Payment",
      "Book at ₹100 + Extra 10% OFF",
      "Cash on Delivery Available",
    ],
  },
  comboSection: {
    badge: "3-IN-1 MONTHLY PACK",
    heading: "What You Get Inside Your Complete Combo",
    subheading:
      "Three separate wellness formats packed together for a simple 1-month routine.",
    all3Included: "ALL 3 ITEMS INCLUDED",
    highlightBadge: "BEST VALUE 1-MONTH BUNDLE",
    highlightHeading: "GET ALL 3 PRODUCTS IN ONE COMBO",
    itemPrefix: "Item",
    quantityLabel: "Quantity",
    ingredientsLabel: "Ingredients",
    usageLabel: "Usage Information",
  },
  pricingSection: {
    badge: "TRANSPARENT OFFER PRICING",
    subheading: "Pick your payment method at checkout to unlock extra instant savings.",
    includedTitle: "Included Inside Every Pack:",
    packDuration: "Pack Duration",
    originalMrp: "Original MRP",
    comboDiscount: "Combo Discount",
    totalSavings: "Combo Savings",
    offerPriceCod: "Offer Price (COD Base)",
    prepaidTitle: "Full Prepaid",
    partialTitle: "Partial Booking",
    codTitle: "Cash on Delivery",
    codSubtitle: "Standard COD",
    extraOff: "Extra",
    bookingWord: "Booking",
    codBalWord: "COD Bal",
    trustLine: "1-Minute Checkout • Discreet Packaging • Live Order Tracking",
  },
  benefitsSection: {
    badge: "SIMPLE & RELIABLE",
    heading: "Why Customers Choose Stamina Boost",
    subheading:
      "Clear pricing, three complementary formats, and flexible Indian payment options.",
  },
  howToUseSection: {
    badge: "SIMPLE 3-STEP GUIDE",
    heading: "How to Use Your Monthly Combo",
    subheading: "Follow the verified printed instructions on each sealed container.",
    stepPrefix: "STEP",
  },
  aboutSection: {
    badge: "OUR BRAND",
    readMore: "Read Full About Us",
  },
  trustSection: {
    badge: "ORDER WITH CONFIDENCE",
    heading: "Transparent Ordering & Dedicated Support",
  },
  faqSection: {
    badge: "QUICK ANSWERS",
    heading: "Frequently Asked Questions",
    subheading:
      "Everything you need to know about pricing, ₹100 booking, COD, and delivery.",
    bottomTitle: "Ready to Order Your Monthly Combo?",
    contactSupport: "Contact Support",
  },
  checkout: {
    backHome: "Back to Home",
    title: "Fast & Secure Checkout",
    secureBadge: "100% Verified Pricing & Secure Order",
    comboDetailsTitle: "Your Complete Monthly Combo Details",
    comboDetailsSubtitle: "1-Month Pack • 3 Sealed Products Included",
    whatsInside: "What's Inside Your Box",
    packDurationTag: "1 Month Full Supply",
    discreetPackingTag: "Discreet Safe Packing",
    panIndiaTag: "Pan-India Delivery",
    step1Title: "Enter Delivery Address",
    step1Subtitle: "Takes less than 30 seconds — enter your mobile & PIN code.",
    fullName: "Full Name *",
    fullNamePh: "Enter your full name",
    mobile: "10-Digit Mobile Number *",
    mobilePh: "Enter 10-digit mobile number",
    emailOptional: "Email Address (Optional)",
    house: "House / Flat / Building No. *",
    housePh: "e.g. House 14, Sector 12",
    street: "Street / Village / Area *",
    streetPh: "e.g. Main Market, MG Road",
    landmarkOptional: "Landmark (Optional)",
    landmarkPh: "Near temple, school, or bus stand",
    city: "City / District *",
    cityPh: "Enter your city",
    state: "State *",
    selectState: "Select State",
    pincode: "6-Digit PIN Code *",
    pincodePh: "e.g. 110001",
    step2Title: "Choose Payment Method & Save Extra",
    step2Subtitle:
      "Save 18% extra on Full Prepaid or 10% extra with ₹100 Booking + COD.",
    prepaidCardTitle: "Full Prepaid Online",
    prepaidBestValue: "BEST SAVINGS",
    partialCardTitle: "Partial Payment (₹100 Booking + COD)",
    codCardTitle: "Cash on Delivery (COD)",
    discountedTotal: "Final Total",
    onlineBooking: "Pay Now (Booking)",
    remainingCod: "Pay on Delivery (COD)",
    orderSummary: "Order & Price Summary",
    qty: "Quantity",
    baseOfferPrice: "Combo Offer Price",
    finalOrderAmount: "Final Order Amount",
    payNowBooking: "Pay Now (Online Booking)",
    remainingCodLabel: "Remaining Balance (Cash on Delivery)",
    payableOnlineToday: "Payable Online Today",
    payableAtDelivery: "Payable at Delivery (COD)",
    processing: "Confirming Your Order...",
    placeMyOrder: "CONFIRM & PLACE ORDER",
  },
  track: {
    badge: "LIVE ORDER TRACKING",
    heading: "Track Your Stamina Boost Order",
    subheading: "Enter your Order ID and registered 10-digit mobile number.",
    orderIdLabel: "Order ID *",
    mobileLabel: "Registered Mobile Number *",
    trackBtn: "Track Order",
    checking: "Checking...",
  },
  footer: {
    quickLinks: "Quick Links",
    customerSupport: "Customer Support",
    legalPolicies: "Legal & Policies",
  },
};

const HI: TranslationStrings = {
  promoStrip:
    "कम्प्लीट मंथली कॉम्बो ₹1,850 | फुल ऑनलाइन पेमेंट पर 18% एक्स्ट्रा छूट | ₹100 बुकिंग + 10% छूट + बाकी COD",
  nav: {
    home: "होम",
    about: "प्रोडक्ट जानकारी",
    combo: "हमारा कॉम्बो",
    benefits: "फायदे",
    howToUse: "उपयोग विधि",
    faqs: "सवाल-जवाब",
    contact: "संपर्क करें",
    trackOrder: "ऑर्डर ट्रैक करें",
    shopNow: "अभी ऑर्डर करें",
    language: "भाषा",
  },
  cta: {
    orderNow: "अभी ऑर्डर करें",
    buyNow: "अभी खरीदें",
    exploreCombo: "कॉम्बो में क्या है देखें",
    getComboNow: "मंथली कॉम्बो ऑर्डर करें",
    proceedToCheckout: "1 मिनट में ऑर्डर करें",
    confirmOrder: "मेरा ऑर्डर कन्फर्म करें",
    stickySubtext: "ऑनलाइन ₹1,517 से • ₹100 बुकिंग • COD उपलब्ध",
    fastOrderNote: "1 मिनट में आसान ऑर्डर • पूरे भारत में डिलीवरी • तुरंत ऑर्डर ID",
  },
  hero: {
    label: "1 महीने का पूरा मेन्स वेलनेस कॉम्बो",
    heading: "Stamina Boost के साथ अपनी वेलनेस को प्राथमिकता दें",
    subheading:
      "एक ही सुविधाजनक मंथली पैक में तीनों प्रोडक्ट्स पाएं — Vigor Botanical Oil, Prana Herbal Blend और Ojas Daily Capsules।",
    offerPrice: "ऑफर कीमत",
    mrp: "MRP",
    youSave: "आपकी बचत",
    comboBadge: "कॉम्बो ऑफर",
    packTag: "कम्प्लीट 1-महीने का कॉम्बो (3 सील पैक)",
    prepaidTag: "फुल प्रीपेड (18% एक्स्ट्रा छूट):",
    partialTag: "पार्शियल COD (10% एक्स्ट्रा छूट):",
    ribbon: "स्पेशल ऑफर – 60.22% छूट + ऑनलाइन पेमेंट पर 18% एक्स्ट्रा छूट या ₹100 बुकिंग",
    features: [
      "1 पैक में 3 फुल-साइज़ प्रोडक्ट्स",
      "फुल ऑनलाइन पेमेंट पर 18% एक्स्ट्रा छूट",
      "सिर्फ ₹100 बुकिंग + 10% एक्स्ट्रा छूट",
      "कैश ऑन डिलीवरी (COD) उपलब्ध",
    ],
  },
  comboSection: {
    badge: "3-इन-1 मंथली पैक",
    heading: "इस मंथली कॉम्बो में आपको क्या मिलेगा",
    subheading: "रोज़ाना की आसान वेलनेस रूटीन के लिए तीन अलग-अलग प्रोडक्ट्स एक साथ।",
    all3Included: "तीनों प्रोडक्ट्स शामिल हैं",
    highlightBadge: "बेस्ट वैल्यू 1-महीने का पैक",
    highlightHeading: "तीनों प्रोडक्ट्स एक ही कॉम्बो में पाएं",
    itemPrefix: "प्रोडक्ट",
    quantityLabel: "मात्रा",
    ingredientsLabel: "सामग्री",
    usageLabel: "उपयोग की जानकारी",
  },
  pricingSection: {
    badge: "पारदर्शी ऑफर कीमत",
    subheading: "चेकआउट पर अपनी पसंद का पेमेंट चुनें और एक्स्ट्रा छूट पाएं।",
    includedTitle: "हर पैक में शामिल:",
    packDuration: "पैक अवधि",
    originalMrp: "मूल MRP",
    comboDiscount: "कॉम्बो छूट",
    totalSavings: "कुल कॉम्बो बचत",
    offerPriceCod: "ऑफर कीमत (COD बेस)",
    prepaidTitle: "फुल प्रीपेड",
    partialTitle: "पार्शियल बुकिंग",
    codTitle: "कैश ऑन डिलीवरी",
    codSubtitle: "सामान्य COD",
    extraOff: "एक्स्ट्रा",
    bookingWord: "बुकिंग",
    codBalWord: "बाकी COD",
    trustLine: "1 मिनट चेकआउट • सुरक्षित गोपनीय पैकिंग • लाइव ऑर्डर ट्रैकिंग",
  },
  benefitsSection: {
    badge: "आसान और भरोसेमंद",
    heading: "ग्राहक Stamina Boost क्यों चुनते हैं",
    subheading: "स्पष्ट कीमत, तीन अलग फॉर्मेट और आसान भारतीय पेमेंट विकल्प।",
  },
  howToUseSection: {
    badge: "आसान 3-स्टेप गाइड",
    heading: "मंथली कॉम्बो का उपयोग कैसे करें",
    subheading: "हर सील बोतल/डिब्बे पर छपे आधिकारिक निर्देशों का पालन करें।",
    stepPrefix: "स्टेप",
  },
  aboutSection: {
    badge: "हमारा ब्रांड",
    readMore: "हमारे बारे में पूरा पढ़ें",
  },
  trustSection: {
    badge: "भरोसे के साथ ऑर्डर करें",
    heading: "पारदर्शी ऑर्डरिंग और समर्पित ग्राहक सहायता",
  },
  faqSection: {
    badge: "तुरंत जवाब",
    heading: "अक्सर पूछे जाने वाले सवाल",
    subheading: "कीमत, ₹100 बुकिंग, COD और डिलीवरी से जुड़े सभी सवालों के जवाब।",
    bottomTitle: "अपना मंथली कॉम्बो अभी ऑर्डर करने के लिए तैयार हैं?",
    contactSupport: "सपोर्ट से संपर्क करें",
  },
  checkout: {
    backHome: "होम पेज पर जाएं",
    title: "तेज़ और सुरक्षित चेकआउट",
    secureBadge: "100% सत्यापित कीमत और सुरक्षित ऑर्डर",
    comboDetailsTitle: "आपके मंथली कॉम्बो की पूरी जानकारी",
    comboDetailsSubtitle: "1 महीने का पैक • 3 सील प्रोडक्ट्स शामिल",
    whatsInside: "बॉक्स के अंदर क्या मिलेगा",
    packDurationTag: "1 महीने की पूरी सप्लाई",
    discreetPackingTag: "गोपनीय और सुरक्षित पैकिंग",
    panIndiaTag: "पूरे भारत में डिलीवरी",
    step1Title: "डिलीवरी का पता भरें",
    step1Subtitle: "सिर्फ 30 सेकंड — अपना मोबाइल नंबर और पिन कोड दर्ज करें।",
    fullName: "पूरा नाम *",
    fullNamePh: "अपना पूरा नाम लिखें",
    mobile: "10-अंकों का मोबाइल नंबर *",
    mobilePh: "10-अंकों का मोबाइल नंबर डालें",
    emailOptional: "ईमेल (वैकल्पिक)",
    house: "मकान / फ्लैट / बिल्डिंग नंबर *",
    housePh: "उदा. मकान 14, सेक्टर 12",
    street: "गली / मोहल्ला / गांव / क्षेत्र *",
    streetPh: "उदा. मेन मार्केट, एमजी रोड",
    landmarkOptional: "पास की पहचान / लैंडमार्क (वैकल्पिक)",
    landmarkPh: "मंदिर, स्कूल या बस स्टैंड के पास",
    city: "शहर / जिला *",
    cityPh: "अपना शहर लिखें",
    state: "राज्य *",
    selectState: "राज्य चुनें",
    pincode: "6-अंकों का पिन कोड *",
    pincodePh: "उदा. 110001",
    step2Title: "पेमेंट का तरीका चुनें और एक्स्ट्रा बचाएं",
    step2Subtitle:
      "फुल ऑनलाइन पेमेंट पर 18% एक्स्ट्रा छूट या ₹100 बुकिंग + COD पर 10% एक्स्ट्रा छूट पाएं।",
    prepaidCardTitle: "फुल प्रीपेड ऑनलाइन पेमेंट",
    prepaidBestValue: "सबसे ज़्यादा बचत",
    partialCardTitle: "पार्शियल पेमेंट (₹100 बुकिंग + बाकी COD)",
    codCardTitle: "कैश ऑन डिलीवरी (COD)",
    discountedTotal: "अंतिम कुल राशि",
    onlineBooking: "अभी ऑनलाइन बुकिंग",
    remainingCod: "डिलीवरी पर दें (COD)",
    orderSummary: "ऑर्डर और कीमत का विवरण",
    qty: "मात्रा",
    baseOfferPrice: "कॉम्बो ऑफर कीमत",
    finalOrderAmount: "अंतिम ऑर्डर राशि",
    payNowBooking: "अभी ऑनलाइन बुकिंग दें",
    remainingCodLabel: "शेष राशि (कैश ऑन डिलीवरी पर)",
    payableOnlineToday: "आज ऑनलाइन भुगतान",
    payableAtDelivery: "डिलीवरी पर देय राशि (COD)",
    processing: "आपका ऑर्डर कन्फर्म हो रहा है...",
    placeMyOrder: "ऑर्डर कन्फर्म करें",
  },
  track: {
    badge: "लाइव ऑर्डर ट्रैकिंग",
    heading: "अपना Stamina Boost ऑर्डर ट्रैक करें",
    subheading: "अपनी ऑर्डर ID और रजिस्टर्ड 10-अंकों का मोबाइल नंबर डालें।",
    orderIdLabel: "ऑर्डर ID *",
    mobileLabel: "रजिस्टर्ड मोबाइल नंबर *",
    trackBtn: "ऑर्डर ट्रैक करें",
    checking: "जाँच हो रही है...",
  },
  footer: {
    quickLinks: "क्विक लिंक्स",
    customerSupport: "कस्टमर सपोर्ट",
    legalPolicies: "लीगल और पॉलिसी",
  },
};

type RegionalTranslationOverride = {
  promoStrip?: string;
  nav?: Partial<TranslationStrings["nav"]>;
  cta?: Partial<TranslationStrings["cta"]>;
  hero?: Partial<TranslationStrings["hero"]>;
  comboSection?: Partial<TranslationStrings["comboSection"]>;
  pricingSection?: Partial<TranslationStrings["pricingSection"]>;
  benefitsSection?: Partial<TranslationStrings["benefitsSection"]>;
  howToUseSection?: Partial<TranslationStrings["howToUseSection"]>;
  aboutSection?: Partial<TranslationStrings["aboutSection"]>;
  trustSection?: Partial<TranslationStrings["trustSection"]>;
  faqSection?: Partial<TranslationStrings["faqSection"]>;
  checkout?: Partial<TranslationStrings["checkout"]>;
  track?: Partial<TranslationStrings["track"]>;
  footer?: Partial<TranslationStrings["footer"]>;
};

function createRegionalTranslation(
  overrides: RegionalTranslationOverride
): TranslationStrings {
  return {
    promoStrip: overrides.promoStrip ?? EN.promoStrip,
    nav: { ...EN.nav, ...overrides.nav },
    cta: { ...EN.cta, ...overrides.cta },
    hero: { ...EN.hero, ...overrides.hero },
    comboSection: { ...EN.comboSection, ...overrides.comboSection },
    pricingSection: { ...EN.pricingSection, ...overrides.pricingSection },
    benefitsSection: { ...EN.benefitsSection, ...overrides.benefitsSection },
    howToUseSection: { ...EN.howToUseSection, ...overrides.howToUseSection },
    aboutSection: { ...EN.aboutSection, ...overrides.aboutSection },
    trustSection: { ...EN.trustSection, ...overrides.trustSection },
    faqSection: { ...EN.faqSection, ...overrides.faqSection },
    checkout: { ...EN.checkout, ...overrides.checkout },
    track: { ...EN.track, ...overrides.track },
    footer: { ...EN.footer, ...overrides.footer },
  };
}

const MR = createRegionalTranslation({
  promoStrip:
    "संपूर्ण मासिक कॉम्बो ₹1,850 | पूर्ण ऑनलाइन पेमेंटवर 18% अतिरिक्त सूट | ₹100 बुकिंग + 10% सूट + उर्वरित COD",
  nav: {
    home: "मुख्यपृष्ठ",
    about: "माहिती",
    combo: "कॉम्बो",
    benefits: "फायदे",
    howToUse: "वापर कसा करावा",
    faqs: "प्रश्नोत्तरे",
    contact: "संपर्क",
    trackOrder: "ऑर्डर ट्रॅक करा",
    shopNow: "आता ऑर्डर करा",
    language: "भाषा",
  },
  cta: {
    orderNow: "आता ऑर्डर करा",
    buyNow: "आता खरेदी करा",
    exploreCombo: "कॉम्बोमध्ये काय आहे पहा",
    getComboNow: "मंथली कॉम्बो ऑर्डर करा",
    proceedToCheckout: "1 मिनिटात ऑर्डर करा",
    confirmOrder: "ऑर्डर कन्फर्म करा",
    stickySubtext: "ऑनलाइन ₹1,517 पासून • ₹100 बुकिंग • COD",
    fastOrderNote: "1 मिनिटात सोपी ऑर्डर • संपूर्ण भारतात डिलिव्हरी",
  },
  hero: {
    label: "1 महिन्याचा संपूर्ण मेन्स वेलनेस कॉम्बो",
    heading: "Stamina Boost सोबत तुमच्या आरोग्याला प्राधान्य द्या",
    subheading:
      "एकाच मासिक पॅकमध्ये तिन्ही उत्पादने मिळवा — Vigor Botanical Oil, Prana Herbal Blend आणि Ojas Daily Capsules.",
    offerPrice: "ऑफर किंमत",
    youSave: "तुमची बचत",
    prepaidTag: "पूर्ण ऑनलाइन (18% अतिरिक्त सूट):",
    partialTag: "पार्शियल COD (10% अतिरिक्त सूट):",
    features: [
      "1 पॅकमध्ये 3 पूर्ण उत्पादने",
      "ऑनलाइन पेमेंटवर 18% अतिरिक्त सूट",
      "फक्त ₹100 बुकिंग + 10% अतिरिक्त सूट",
      "कॅश ऑन डिलिव्हरी (COD) उपलब्ध",
    ],
  },
  comboSection: {
    heading: "तुमच्या मासिक कॉम्बोमध्ये काय मिळेल",
    highlightHeading: "तिन्ही उत्पादने एकाच कॉम्बोमध्ये मिळवा",
  },
  checkout: {
    title: "जलद आणि सुरक्षित चेकआउट",
    comboDetailsTitle: "तुमच्या मासिक कॉम्बोची संपूर्ण माहिती",
    whatsInside: "बॉक्समध्ये काय मिळेल",
    step1Title: "डिलिव्हरी पत्ता भरा",
    step2Title: "पेमेंट पद्धत निवडा आणि अतिरिक्त बचत करा",
    orderSummary: "ऑर्डर आणि किंमत तपशील",
    placeMyOrder: "ऑर्डर कन्फर्म करा",
  },
  track: {
    heading: "तुमची ऑर्डर ट्रॅक करा",
    trackBtn: "ऑर्डर ट्रॅक करा",
  },
});

const TA = createRegionalTranslation({
  promoStrip:
    "முழு மாதாந்திர காம்போ ₹1,850 | முழு ஆன்லைன் கட்டணத்திற்கு 18% கூடுதல் தள்ளுபடி | ₹100 முன்பதிவு + 10% தள்ளுபடி + COD",
  nav: {
    home: "முகப்பு",
    about: "தயாரிப்பு பற்றி",
    combo: "காம்போ",
    benefits: "நன்மைகள்",
    howToUse: "பயன்படுத்தும் முறை",
    faqs: "கேள்விகள்",
    contact: "தொடர்பு",
    trackOrder: "ஆர்டர் நிலை",
    shopNow: "இப்போது ஆர்டர் செய்க",
    language: "மொழி",
  },
  cta: {
    orderNow: "இப்போது ஆர்டர் செய்க",
    buyNow: "இப்போது வாங்கவும்",
    exploreCombo: "காம்போ விவரம் பார்க்க",
    getComboNow: "மாதாந்திர காம்போ வாங்குக",
    proceedToCheckout: "1 நிமிடத்தில் ஆர்டர் செய்க",
    confirmOrder: "ஆர்டரை உறுதி செய்க",
    stickySubtext: "ஆன்லைன் ₹1,517 முதல் • ₹100 புக்கிங் • COD",
    fastOrderNote: "1 நிமிட எளிய ஆர்டர் • இந்தியா முழுவதும் டெலிவரி",
  },
  hero: {
    label: "1 மாத முழு ஆண்கள் வெல்னஸ் காம்போ",
    heading: "Stamina Boost உடன் உங்கள் நலனுக்கு முன்னுரிமை அளியுங்கள்",
    subheading:
      "ஒரே மாதாந்திர பேக்கில் 3 தயாரிப்புகள் — Vigor Botanical Oil, Prana Herbal Blend மற்றும் Ojas Daily Capsules.",
    offerPrice: "சலுகை விலை",
    youSave: "உங்கள் சேமிப்பு",
    prepaidTag: "முழு ஆன்லைன் (18% கூடுதல் தள்ளுபடி):",
    partialTag: "பகுதி COD (10% கூடுதல் தள்ளுபடி):",
    features: [
      "1 பேக்கில் 3 முழு தயாரிப்புகள்",
      "முழு ஆன்லைன் கட்டணத்தில் 18% கூடுதல் தள்ளுபடி",
      "₹100 முன்பதிவு + 10% கூடுதல் தள்ளுபடி",
      "கேஷ் ஆன் டெலிவரி (COD) வசதி",
    ],
  },
  comboSection: {
    heading: "உங்கள் மாதாந்திர காம்போவில் உள்ளவை",
    highlightHeading: "மூன்று தயாரிப்புகளும் ஒரே காம்போவில்",
  },
  checkout: {
    title: "விரைவான மற்றும் பாதுகாப்பான செக்அவுட்",
    comboDetailsTitle: "உங்கள் மாதாந்திர காம்போ முழு விவரம்",
    whatsInside: "பெட்டியில் உள்ள தயாரிப்புகள்",
    step1Title: "டெலிவரி முகவரியை உள்ளிடவும்",
    step2Title: "கட்டண முறையைத் தேர்ந்தெடுத்து சேமிக்கவும்",
    orderSummary: "ஆர்டர் மற்றும் விலை சுருக்கம்",
    placeMyOrder: "ஆர்டரை உறுதி செய்க",
  },
  track: {
    heading: "உங்கள் ஆர்டரை கண்காணிக்கவும்",
    trackBtn: "நிலை பார்க்க",
  },
});

const TE = createRegionalTranslation({
  promoStrip:
    "పూర్తి నెలవారీ కాంబో ₹1,850 | పూర్తి ఆన్‌లైన్ పేమెంట్‌పై 18% అదనపు తగ్గింపు | ₹100 బుకింగ్ + 10% తగ్గింపు + COD",
  nav: {
    home: "హోమ్",
    about: "వివరాలు",
    combo: "కాంబో",
    benefits: "ప్రయోజనాలు",
    howToUse: "వాడే విధానం",
    faqs: "ప్రశ్నలు",
    contact: "సంప్రదించండి",
    trackOrder: "ఆర్డర్ ట్రాక్",
    shopNow: "ఇప్పుడే ఆర్డర్ చేయండి",
    language: "భాష",
  },
  cta: {
    orderNow: "ఇప్పుడే ఆర్డర్ చేయండి",
    buyNow: "ఇప్పుడే కొనండి",
    exploreCombo: "కాంబో వివరాలు చూడండి",
    getComboNow: "మంత్లీ కాంబో ఆర్డర్ చేయండి",
    proceedToCheckout: "1 నిమిషంలో ఆర్డర్ చేయండి",
    confirmOrder: "ఆర్డర్ కన్ఫర్మ్ చేయండి",
    stickySubtext: "ఆన్‌లైన్ ₹1,517 నుండి • ₹100 బుకింగ్ • COD",
    fastOrderNote: "1 నిమిషంలో సులభమైన ఆర్డర్ • భారతదేశం అంతటా డెలివరీ",
  },
  hero: {
    label: "1 నెల పూర్తి మెన్స్ వెల్నెస్ కాంబో",
    heading: "Stamina Boost తో మీ ఆరోగ్యానికి ప్రాధాన్యత ఇవ్వండి",
    subheading:
      "ఒకే నెలవారీ ప్యాక్‌లో 3 ఉత్పత్తులు — Vigor Botanical Oil, Prana Herbal Blend మరియు Ojas Daily Capsules.",
    offerPrice: "ఆఫర్ ధర",
    youSave: "మీ ఆదా",
    prepaidTag: "పూర్తి ప్రీపెయిడ్ (18% అదనపు తగ్గింపు):",
    partialTag: "పార్షియల్ COD (10% అదనపు తగ్గింపు):",
    features: [
      "1 ప్యాక్‌లో 3 పూర్తి ఉత్పత్తులు",
      "ఆన్‌లైన్ పేమెంట్‌పై 18% అదనపు తగ్గింపు",
      "₹100 బుకింగ్ + 10% అదనపు తగ్గింపు",
      "క్యాష్ ఆన్ డెలివరీ (COD) అందుబాటులో ఉంది",
    ],
  },
  comboSection: {
    heading: "మీ నెలవారీ కాంబోలో ఏమేమి ఉంటాయి",
    highlightHeading: "మూడు ఉత్పత్తులు ఒకే కాంబోలో పొందండి",
  },
  checkout: {
    title: "వేగవంతమైన & సురక్షితమైన చెక్అవుట్",
    comboDetailsTitle: "మీ నెలవారీ కాంబో పూర్తి వివరాలు",
    whatsInside: "బాక్స్‌లో ఉండే ఉత్పత్తులు",
    step1Title: "డెలివరీ చిరునామా నమోదు చేయండి",
    step2Title: "పేమెంట్ విధానం ఎంచుకుని అదనంగా ఆదా చేయండి",
    orderSummary: "ఆర్డర్ & ధర వివరాలు",
    placeMyOrder: "ఆర్డర్ కన్ఫర్మ్ చేయండి",
  },
  track: {
    heading: "మీ ఆర్డర్ స్థితిని ట్రాక్ చేయండి",
    trackBtn: "ట్రాక్ చేయండి",
  },
});

const BN = createRegionalTranslation({
  promoStrip:
    "সম্পূর্ণ মাসিক কম্বো ₹1,850 | সম্পূর্ণ অনলাইন পেমেন্টে 18% অতিরিক্ত ছাড় | ₹100 বুকিং + 10% ছাড় + বাকি COD",
  nav: {
    home: "হোম",
    about: "পণ্য বিবরণ",
    combo: "কম্বো",
    benefits: "সুবিধা",
    howToUse: "ব্যবহারের নিয়ম",
    faqs: "প্রশ্নোত্তর",
    contact: "যোগাযোগ",
    trackOrder: "অর্ডার ট্র্যাক",
    shopNow: "এখনই অর্ডার করুন",
    language: "ভাষা",
  },
  cta: {
    orderNow: "এখনই অর্ডার করুন",
    buyNow: "এখনই কিনুন",
    exploreCombo: "কম্বোতে কী আছে দেখুন",
    getComboNow: "মাসিক কম্বো অর্ডার করুন",
    proceedToCheckout: "১ মিনিটে অর্ডার করুন",
    confirmOrder: "অর্ডার কনফার্ম করুন",
    stickySubtext: "অনলাইনে ₹1,517 থেকে • ₹100 বুকিং • COD",
    fastOrderNote: "১ মিনিটে সহজ অর্ডার • সারা ভারতে ডেলিভারি",
  },
  hero: {
    label: "১ মাসের সম্পূর্ণ মেনস ওয়েলনেস কম্বো",
    heading: "Stamina Boost দিয়ে আপনার সুস্থতাকে অগ্রাধিকার দিন",
    subheading:
      "একটি সহজ মাসিক প্যাকে ৩টি পণ্য পান — Vigor Botanical Oil, Prana Herbal Blend এবং Ojas Daily Capsules।",
    offerPrice: "অফার মূল্য",
    youSave: "আপনার সাশ্রয়",
    prepaidTag: "সম্পূর্ণ প্রিপেইড (18% অতিরিক্ত ছাড়):",
    partialTag: "পার্শিয়াল COD (10% অতিরিক্ত ছাড়):",
    features: [
      "১ প্যাকে ৩টি পূর্ণ পণ্য",
      "অনলাইন পেমেন্টে 18% অতিরিক্ত ছাড়",
      "₹100 বুকিং + 10% অতিরিক্ত ছাড়",
      "ক্যাশ অন ডেলিভারি (COD) উপলব্ধ",
    ],
  },
  comboSection: {
    heading: "আপনার মাসিক কম্বোতে যা থাকছে",
    highlightHeading: "তিনটি পণ্য এক কম্বোতেই পান",
  },
  checkout: {
    title: "দ্রুত ও নিরাপদ চেকআউট",
    comboDetailsTitle: "আপনার মাসিক কম্বোর সম্পূর্ণ বিবরণ",
    whatsInside: "বক্সের ভেতরে যা পাবেন",
    step1Title: "ডেলিভারি ঠিকানা লিখুন",
    step2Title: "পেমেন্ট পদ্ধতি বেছে নিন ও বেশি সাশ্রয় করুন",
    orderSummary: "অর্ডার ও মূল্যের বিবরণ",
    placeMyOrder: "অর্ডার কনফার্ম করুন",
  },
  track: {
    heading: "আপনার অর্ডার ট্র্যাক করুন",
    trackBtn: "ট্র্যাক করুন",
  },
});

const GU = createRegionalTranslation({
  promoStrip:
    "સંપૂર્ણ માસિક કોમ્બો ₹1,850 | પૂરા ઓનલાઈન પેમેન્ટ પર 18% વધારાની છૂટ | ₹100 બુકિંગ + 10% છૂટ + બાકી COD",
  nav: {
    home: "હોમ",
    about: "માહિતી",
    combo: "કોમ્બો",
    benefits: "ફાયદા",
    howToUse: "ઉપયોગની રીત",
    faqs: "પ્રશ્નો",
    contact: "સંપર્ક",
    trackOrder: "ઓર્ડર ટ્રેક કરો",
    shopNow: "હમણાં ઓર્ડર કરો",
    language: "ભાષા",
  },
  cta: {
    orderNow: "હમણાં ઓર્ડર કરો",
    buyNow: "હમણાં ખરીદો",
    exploreCombo: "કોમ્બોમાં શું છે જુઓ",
    getComboNow: "મંથલી કોમ્બો ઓર્ડર કરો",
    proceedToCheckout: "1 મિનિટમાં ઓર્ડર કરો",
    confirmOrder: "ઓર્ડર કન્ફર્મ કરો",
    stickySubtext: "ઓનલાઈન ₹1,517 થી • ₹100 બુકિંગ • COD",
    fastOrderNote: "1 મિનિટમાં સરળ ઓર્ડર • સમગ્ર ભારતમાં ડિલિવરી",
  },
  hero: {
    label: "1 મહિનાનો સંપૂર્ણ મેન્સ વેલનેસ કોમ્બો",
    heading: "Stamina Boost સાથે તમારા સ્વાસ્થ્યને પ્રાથમિકતા આપો",
    subheading:
      "એક જ માસિક પેકમાં ત્રણેય પ્રોડક્ટ્સ મેળવો — Vigor Botanical Oil, Prana Herbal Blend અને Ojas Daily Capsules.",
    offerPrice: "ઓફર કિંમત",
    youSave: "તમારી બચત",
    prepaidTag: "ફુલ પ્રીપેડ (18% વધારાની છૂટ):",
    partialTag: "પાર્શિયલ COD (10% વધારાની છૂટ):",
    features: [
      "1 પેકમાં 3 સંપૂર્ણ પ્રોડક્ટ્સ",
      "ઓનલાઈન પેમેન્ટ પર 18% વધારાની છૂટ",
      "₹100 બુકિંગ + 10% વધારાની છૂટ",
      "કેશ ઓન ડિલિવરી (COD) ઉપલબ્ધ",
    ],
  },
  comboSection: {
    heading: "તમારા માસિક કોમ્બોમાં શું મળશે",
    highlightHeading: "ત્રણેય પ્રોડક્ટ્સ એક જ કોમ્બોમાં મેળવો",
  },
  checkout: {
    title: "ઝડપી અને સુરક્ષિત ચેકઆઉટ",
    comboDetailsTitle: "તમારા માસિક કોમ્બોની સંપૂર્ણ વિગત",
    whatsInside: "બોક્સમાં શું મળશે",
    step1Title: "ડિલિવરી સરનામું ભરો",
    step2Title: "પેમેન્ટ પદ્ધતિ પસંદ કરો અને વધારાની બચત કરો",
    orderSummary: "ઓર્ડર અને કિંમતની વિગત",
    placeMyOrder: "ઓર્ડર કન્ફર્મ કરો",
  },
  track: {
    heading: "તમારો ઓર્ડર ટ્રેક કરો",
    trackBtn: "ટ્રેક કરો",
  },
});

const KN = createRegionalTranslation({
  promoStrip:
    "ಸಂಪೂರ್ಣ ಮಾಸಿಕ ಕಾಂಬೊ ₹1,850 | ಪೂರ್ಣ ಆನ್‌ಲೈನ್ ಪಾವತಿಗೆ 18% ಹೆಚ್ಚುವರಿ ರಿಯಾಯಿತಿ | ₹100 ಬುಕಿಂಗ್ + 10% ರಿಯಾಯಿತಿ + COD",
  nav: {
    home: "ಮುಖಪುಟ",
    about: "ಮಾಹಿತಿ",
    combo: "ಕಾಂಬೊ",
    benefits: "ಪ್ರಯೋಜನಗಳು",
    howToUse: "ಬಳಸುವ ವಿಧಾನ",
    faqs: "ಪ್ರಶ್ನೆಗಳು",
    contact: "ಸಂಪರ್ಕಿಸಿ",
    trackOrder: "ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್",
    shopNow: "ಈಗಲೇ ಆರ್ಡರ್ ಮಾಡಿ",
    language: "ಭಾಷೆ",
  },
  cta: {
    orderNow: "ಈಗಲೇ ಆರ್ಡರ್ ಮಾಡಿ",
    buyNow: "ಈಗಲೇ ಖರೀದಿಸಿ",
    exploreCombo: "ಕಾಂಬೊ ವಿವರ ನೋಡಿ",
    getComboNow: "ಮಾಸಿಕ ಕಾಂಬೊ ಆರ್ಡರ್ ಮಾಡಿ",
    proceedToCheckout: "1 ನಿಮಿಷದಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಿ",
    confirmOrder: "ಆರ್ಡರ್ ದೃಢೀಕರಿಸಿ",
    stickySubtext: "ಆನ್‌ಲೈನ್ ₹1,517 ರಿಂದ • ₹100 ಬುಕಿಂಗ್ • COD",
    fastOrderNote: "1 ನಿಮಿಷದಲ್ಲಿ ಸುಲಭ ಆರ್ಡರ್ • ಭಾರತದಾದ್ಯಂತ ಡೆಲಿವರಿ",
  },
  hero: {
    label: "1 ತಿಂಗಳ ಸಂಪೂರ್ಣ ಮೆನ್ಸ್ ವೆಲ್ನೆಸ್ ಕಾಂಬೊ",
    heading: "Stamina Boost ನೊಂದಿಗೆ ನಿಮ್ಮ ಆರೋಗ್ಯಕ್ಕೆ ಆದ್ಯತೆ ನೀಡಿ",
    subheading:
      "ಒಂದೇ ಮಾಸಿಕ ಪ್ಯಾಕ್‌ನಲ್ಲಿ 3 ಉತ್ಪನ್ನಗಳು — Vigor Botanical Oil, Prana Herbal Blend ಮತ್ತು Ojas Daily Capsules.",
    offerPrice: "ಆಫರ್ ಬೆಲೆ",
    youSave: "ನಿಮ್ಮ ಉಳಿತಾಯ",
    prepaidTag: "ಪೂರ್ಣ ಪ್ರೀಪೇಯ್ಡ್ (18% ಹೆಚ್ಚುವರಿ ರಿಯಾಯಿತಿ):",
    partialTag: "ಪಾರ್ಷಿಯಲ್ COD (10% ಹೆಚ್ಚುವರಿ ರಿಯಾಯಿತಿ):",
    features: [
      "1 ಪ್ಯಾಕ್‌ನಲ್ಲಿ 3 ಪೂರ್ಣ ಉತ್ಪನ್ನಗಳು",
      "ಆನ್‌ಲೈನ್ ಪಾವತಿಗೆ 18% ಹೆಚ್ಚುವರಿ ರಿಯಾಯಿತಿ",
      "₹100 ಬುಕಿಂಗ್ + 10% ಹೆಚ್ಚುವರಿ ರಿಯಾಯಿತಿ",
      "ಕ್ಯಾಶ್ ಆನ್ ಡೆಲಿವರಿ (COD) ಲಭ್ಯವಿದೆ",
    ],
  },
  comboSection: {
    heading: "ನಿಮ್ಮ ಮಾಸಿಕ ಕಾಂಬೊದಲ್ಲಿ ಏನಿದೆ",
    highlightHeading: "ಮೂರು ಉತ್ಪನ್ನಗಳನ್ನು ಒಂದೇ ಕಾಂಬೊದಲ್ಲಿ ಪಡೆಯಿರಿ",
  },
  checkout: {
    title: "ವೇಗವಾದ ಮತ್ತು ಸುರಕ್ಷಿತ ಚೆಕ್ಔಟ್",
    comboDetailsTitle: "ನಿಮ್ಮ ಮಾಸಿಕ ಕಾಂಬೊ ಸಂಪೂರ್ಣ ವಿವರಗಳು",
    whatsInside: "ಬಾಕ್ಸ್ ಒಳಗೆ ಇರುವ ಉತ್ಪನ್ನಗಳು",
    step1Title: "ಡೆಲಿವರಿ ವಿಳಾಸ ನಮೂದಿಸಿ",
    step2Title: "ಪಾವತಿ ವಿಧಾನ ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಹೆಚ್ಚುವರಿ ಉಳಿಸಿ",
    orderSummary: "ಆರ್ಡರ್ ಮತ್ತು ಬೆಲೆ ವಿವರ",
    placeMyOrder: "ಆರ್ಡರ್ ದೃಢೀಕರಿಸಿ",
  },
  track: {
    heading: "ನಿಮ್ಮ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ",
    trackBtn: "ಟ್ರ್ಯಾಕ್ ಮಾಡಿ",
  },
});

const ML = createRegionalTranslation({
  promoStrip:
    "സമ്പൂർണ്ണ പ്രതിമാസ കോംബോ ₹1,850 | മുഴുവൻ ഓൺലൈൻ പേയ്‌മെന്റിന് 18% അധിക കിഴിവ് | ₹100 ബുക്കിംഗ് + 10% കിഴിവ് + COD",
  nav: {
    home: "ഹോം",
    about: "വിവരങ്ങൾ",
    combo: "കോംബോ",
    benefits: "ഗുണങ്ങൾ",
    howToUse: "ഉപയോഗരീതി",
    faqs: "ചോദ്യങ്ങൾ",
    contact: "ബന്ധപ്പെടുക",
    trackOrder: "ഓർഡർ ട്രാക്ക്",
    shopNow: "ഇപ്പോൾ ഓർഡർ ചെയ്യുക",
    language: "ഭാഷ",
  },
  cta: {
    orderNow: "ഇപ്പോൾ ഓർഡർ ചെയ്യുക",
    buyNow: "ഇപ്പോൾ വാങ്ങുക",
    exploreCombo: "കോംബോ വിവരങ്ങൾ കാണുക",
    getComboNow: "പ്രതിമാസ കോംബോ ഓർഡർ ചെയ്യുക",
    proceedToCheckout: "1 മിനിറ്റിൽ ഓർഡർ ചെയ്യുക",
    confirmOrder: "ഓർഡർ ഉറപ്പാക്കുക",
    stickySubtext: "ഓൺലൈൻ ₹1,517 മുതൽ • ₹100 ബുക്കിംഗ് • COD",
    fastOrderNote: "1 മിനിറ്റിൽ എളുപ്പമുള്ള ഓർഡർ • ഇന്ത്യയിലുടനീളം ഡെലിവറി",
  },
  hero: {
    label: "1 മാസത്തെ സമ്പൂർണ്ണ മെൻസ് വെൽനസ് കോംബോ",
    heading: "Stamina Boost ഉപയോഗിച്ച് നിങ്ങളുടെ ആരോഗ്യത്തിന് മുൻഗണന നൽകുക",
    subheading:
      "ഒരു മാസത്തെ പാക്കിൽ 3 ഉൽപ്പന്നങ്ങൾ — Vigor Botanical Oil, Prana Herbal Blend, Ojas Daily Capsules.",
    offerPrice: "ഓഫർ വില",
    youSave: "നിങ്ങളുടെ ലാഭം",
    prepaidTag: "മുഴുവൻ ഓൺലൈൻ (18% അധിക കിഴിവ്):",
    partialTag: "പാർഷ്യൽ COD (10% അധിക കിഴിവ്):",
    features: [
      "1 പാക്കിൽ 3 പൂർണ്ണ ഉൽപ്പന്നങ്ങൾ",
      "ഓൺലൈൻ പേയ്‌മെന്റിന് 18% അധിക കിഴിവ്",
      "₹100 ബുക്കിംഗ് + 10% അധിക കിഴിവ്",
      "ക്യാഷ് ഓൺ ഡെലിവറി (COD) ലഭ്യമാണ്",
    ],
  },
  comboSection: {
    heading: "നിങ്ങളുടെ പ്രതിമാസ കോംബോയിൽ ഉൾപ്പെട്ടവ",
    highlightHeading: "മൂന്ന് ഉൽപ്പന്നങ്ങളും ഒരു കോംബോയിൽ നേടൂ",
  },
  checkout: {
    title: "വേഗതയേറിയതും സുരക്ഷിതവുമായ ചെക്ക്ഔട്ട്",
    comboDetailsTitle: "നിങ്ങളുടെ പ്രതിമാസ കോംബോ പൂർണ്ണ വിവരങ്ങൾ",
    whatsInside: "ബോക്സിനുള്ളിൽ ലഭിക്കുന്നവ",
    step1Title: "ഡെലിവറി വിലാസം നൽകുക",
    step2Title: "പേയ്‌മെന്റ് രീതി തിരഞ്ഞെടുത്ത് അധികം ലാഭിക്കുക",
    orderSummary: "ഓർഡറും വില വിവരങ്ങളും",
    placeMyOrder: "ഓർഡർ ഉറപ്പാക്കുക",
  },
  track: {
    heading: "നിങ്ങളുടെ ഓർഡർ ട്രാക്ക് ചെയ്യുക",
    trackBtn: "ട്രാക്ക് ചെയ്യുക",
  },
});

const PA = createRegionalTranslation({
  promoStrip:
    "ਪੂਰਾ ਮਹੀਨਾਵਾਰ ਕੌਂਬੋ ₹1,850 | ਪੂਰੇ ਆਨਲਾਈਨ ਪੇਮੈਂਟ 'ਤੇ 18% ਵਾਧੂ ਛੋਟ | ₹100 ਬੁਕਿੰਗ + 10% ਛੋਟ + ਬਾਕੀ COD",
  nav: {
    home: "ਹੋਮ",
    about: "ਜਾਣਕਾਰੀ",
    combo: "ਕੌਂਬੋ",
    benefits: "ਫਾਇਦੇ",
    howToUse: "ਵਰਤਣ ਦਾ ਤਰੀਕਾ",
    faqs: "ਸਵਾਲ-ਜਵਾਬ",
    contact: "ਸੰਪਰਕ",
    trackOrder: "ਆਰਡਰ ਟ੍ਰੈਕ ਕਰੋ",
    shopNow: "ਹੁਣੇ ਆਰਡਰ ਕਰੋ",
    language: "ਭਾਸ਼ਾ",
  },
  cta: {
    orderNow: "ਹੁਣੇ ਆਰਡਰ ਕਰੋ",
    buyNow: "ਹੁਣੇ ਖਰੀਦੋ",
    exploreCombo: "ਕੌਂਬੋ ਵਿੱਚ ਕੀ ਹੈ ਵੇਖੋ",
    getComboNow: "ਮਹੀਨਾਵਾਰ ਕੌਂਬੋ ਆਰਡਰ ਕਰੋ",
    proceedToCheckout: "1 ਮਿੰਟ ਵਿੱਚ ਆਰਡਰ ਕਰੋ",
    confirmOrder: "ਆਰਡਰ ਕਨਫਰਮ ਕਰੋ",
    stickySubtext: "ਆਨਲਾਈਨ ₹1,517 ਤੋਂ • ₹100 ਬੁਕਿੰਗ • COD",
    fastOrderNote: "1 ਮਿੰਟ ਵਿੱਚ ਆਸਾਨ ਆਰਡਰ • ਪੂਰੇ ਭਾਰਤ ਵਿੱਚ ਡਿਲੀਵਰੀ",
  },
  hero: {
    label: "1 ਮਹੀਨੇ ਦਾ ਪੂਰਾ ਮੇਨਜ਼ ਵੈਲਨੈਸ ਕੌਂਬੋ",
    heading: "Stamina Boost ਨਾਲ ਆਪਣੀ ਸਿਹਤ ਨੂੰ ਤਰਜੀਹ ਦਿਓ",
    subheading:
      "ਇੱਕ ਹੀ ਮਹੀਨਾਵਾਰ ਪੈਕ ਵਿੱਚ ਤਿੰਨੋਂ ਪ੍ਰੋਡਕਟ ਪਾਓ — Vigor Botanical Oil, Prana Herbal Blend ਅਤੇ Ojas Daily Capsules.",
    offerPrice: "ਆਫਰ ਕੀਮਤ",
    youSave: "ਤੁਹਾਡੀ ਬਚਤ",
    prepaidTag: "ਪੂਰਾ ਪ੍ਰੀਪੇਡ (18% ਵਾਧੂ ਛੋਟ):",
    partialTag: "ਪਾਰਸ਼ੀਅਲ COD (10% ਵਾਧੂ ਛੋਟ):",
    features: [
      "1 ਪੈਕ ਵਿੱਚ 3 ਪੂਰੇ ਪ੍ਰੋਡਕਟ",
      "ਆਨਲਾਈਨ ਪੇਮੈਂਟ 'ਤੇ 18% ਵਾਧੂ ਛੋਟ",
      "₹100 ਬੁਕਿੰਗ + 10% ਵਾਧੂ ਛੋਟ",
      "ਕੈਸ਼ ਆਨ ਡਿਲੀਵਰੀ (COD) ਉਪਲਬਧ",
    ],
  },
  comboSection: {
    heading: "ਤੁਹਾਡੇ ਮਹੀਨਾਵਾਰ ਕੌਂਬੋ ਵਿੱਚ ਕੀ ਮਿਲੇਗਾ",
    highlightHeading: "ਤਿੰਨੋਂ ਪ੍ਰੋਡਕਟ ਇੱਕੋ ਕੌਂਬੋ ਵਿੱਚ ਪਾਓ",
  },
  checkout: {
    title: "ਤੇਜ਼ ਅਤੇ ਸੁਰੱਖਿਅਤ ਚੈੱਕਆਉਟ",
    comboDetailsTitle: "ਤੁਹਾਡੇ ਮਹੀਨਾਵਾਰ ਕੌਂਬੋ ਦੀ ਪੂਰੀ ਜਾਣਕਾਰੀ",
    whatsInside: "ਬਕਸੇ ਵਿੱਚ ਕੀ ਮਿਲੇਗਾ",
    step1Title: "ਡਿਲੀਵਰੀ ਪਤਾ ਭਰੋ",
    step2Title: "ਪੇਮੈਂਟ ਦਾ ਤਰੀਕਾ ਚੁਣੋ ਅਤੇ ਵਾਧੂ ਬਚਾਓ",
    orderSummary: "ਆਰਡਰ ਅਤੇ ਕੀਮਤ ਦਾ ਵੇਰਵਾ",
    placeMyOrder: "ਆਰਡਰ ਕਨਫਰਮ ਕਰੋ",
  },
  track: {
    heading: "ਆਪਣਾ ਆਰਡਰ ਟ੍ਰੈਕ ਕਰੋ",
    trackBtn: "ਟ੍ਰੈਕ ਕਰੋ",
  },
});

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: EN,
  hi: HI,
  mr: MR,
  ta: TA,
  te: TE,
  bn: BN,
  gu: GU,
  kn: KN,
  ml: ML,
  pa: PA,
};

export function getTranslation(lang: LanguageCode): TranslationStrings {
  return TRANSLATIONS[lang] || EN;
}
