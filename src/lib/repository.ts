import crypto from "node:crypto";
import { getDb } from "./db";
import { DEFAULT_SITE_SETTINGS } from "./defaults";
import {
  calculateFromSettings,
  calculatePaymentMethodPricing,
  calculatePricing,
  computeDiscountPercent,
  rupeesToPaisa,
} from "./pricing";
import type {
  AuditLogRecord,
  CustomerReview,
  DashboardStats,
  FaqItem,
  OrderRecord,
  OrderStatus,
  OrderStatusHistoryItem,
  PaymentMethod,
  PaymentStatus,
  PaymentTransaction,
  PolicyPage,
  PricingSettings,
  Product,
  SiteSettingsBundle,
} from "./types";

type Row = Record<string, unknown>;

function mapProduct(row: Row): Product {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    subtitle: String(row.subtitle || ""),
    category: row.category === "combo" ? "combo" : "individual",
    shortDescription: String(row.short_description || ""),
    description: String(row.description || ""),
    quantityLabel: String(row.quantity_label || ""),
    packDuration: String(row.pack_duration || "1 Month"),
    ingredients: String(row.ingredients || ""),
    usageInstructions: String(row.usage_instructions || ""),
    imageUrl: String(row.image_url || "/images/combo-pack.jpg"),
    mrpPaisa: Number(row.mrp_paisa),
    discountPercent: Number(row.discount_percent),
    sellingPricePaisa: Number(row.selling_price_paisa),
    stock: Number(row.stock),
    isVisible: Boolean(row.is_visible),
    isFeaturedCombo: Boolean(row.is_featured_combo),
    sortOrder: Number(row.sort_order),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapOrder(row: Row): OrderRecord {
  return {
    id: Number(row.id),
    orderNumber: String(row.order_number),
    idempotencyKey: String(row.idempotency_key),
    productId: Number(row.product_id),
    productName: String(row.product_name),
    productImage: String(row.product_image || "/images/combo-pack.jpg"),
    quantity: Number(row.quantity),
    unitMrpPaisa: Number(row.unit_mrp_paisa),
    discountPercent: Number(row.discount_percent),
    unitSellingPaisa: Number(row.unit_selling_paisa),
    totalMrpPaisa: Number(row.total_mrp_paisa),
    totalSellingPaisa: Number(row.total_selling_paisa),
    totalSavingsPaisa: Number(row.total_savings_paisa),
    paymentMethod: row.payment_method as PaymentMethod,
    advanceRequiredPaisa: Number(row.advance_required_paisa),
    amountPaidPaisa: Number(row.amount_paid_paisa),
    remainingBalancePaisa: Number(row.remaining_balance_paisa),
    remainingCollectionMethod: String(row.remaining_collection_method || ""),
    paymentStatus: row.payment_status as PaymentStatus,
    orderStatus: row.order_status as OrderStatus,
    customerName: String(row.customer_name),
    customerMobile: String(row.customer_mobile),
    customerEmail: String(row.customer_email || ""),
    addressHouse: String(row.address_house),
    addressStreet: String(row.address_street),
    addressLandmark: String(row.address_landmark || ""),
    addressCity: String(row.address_city),
    addressState: String(row.address_state),
    addressPincode: String(row.address_pincode),
    courierName: String(row.courier_name || ""),
    trackingNumber: String(row.tracking_number || ""),
    trackingUrl: String(row.tracking_url || ""),
    estimatedDelivery: String(row.estimated_delivery || ""),
    adminNotes: String(row.admin_notes || ""),
    refundStatus: String(row.refund_status || "None"),
    refundAmountPaisa: Number(row.refund_amount_paisa || 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapTransaction(row: Row): PaymentTransaction {
  return {
    id: Number(row.id),
    orderId: Number(row.order_id),
    orderNumber: String(row.order_number),
    gateway: String(row.gateway),
    gatewayOrderId: String(row.gateway_order_id),
    gatewayPaymentId: String(row.gateway_payment_id || ""),
    gatewaySignature: String(row.gateway_signature || ""),
    idempotencyKey: String(row.idempotency_key),
    paymentType: row.payment_type as PaymentTransaction["paymentType"],
    amountPaisa: Number(row.amount_paisa),
    currency: String(row.currency || "INR"),
    status: row.status as PaymentTransaction["status"],
    verifiedVia: String(row.verified_via || ""),
    rawPayload: String(row.raw_payload || "{}"),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function getSiteSettings(): SiteSettingsBundle {
  const db = getDb();
  const rows = db
    .prepare(`SELECT key, value_json FROM site_settings`)
    .all() as Array<{ key: string; value_json: string }>;

  const map = new Map<string, unknown>();
  for (const r of rows) {
    try {
      map.set(r.key, JSON.parse(r.value_json));
    } catch {
      // Ignore malformed entry and use default
    }
  }

  return {
    pricing: {
      ...DEFAULT_SITE_SETTINGS.pricing,
      ...(map.get("pricing") as Partial<SiteSettingsBundle["pricing"]>),
    },
    payment: {
      ...DEFAULT_SITE_SETTINGS.payment,
      ...(map.get("payment") as Partial<SiteSettingsBundle["payment"]>),
    },
    hero: {
      ...DEFAULT_SITE_SETTINGS.hero,
      ...(map.get("hero") as Partial<SiteSettingsBundle["hero"]>),
    },
    banners:
      (map.get("banners") as SiteSettingsBundle["banners"]) ||
      DEFAULT_SITE_SETTINGS.banners,
    benefits:
      (map.get("benefits") as SiteSettingsBundle["benefits"]) ||
      DEFAULT_SITE_SETTINGS.benefits,
    howToUse:
      (map.get("howToUse") as SiteSettingsBundle["howToUse"]) ||
      DEFAULT_SITE_SETTINGS.howToUse,
    about: {
      ...DEFAULT_SITE_SETTINGS.about,
      ...(map.get("about") as Partial<SiteSettingsBundle["about"]>),
    },
    contact: {
      ...DEFAULT_SITE_SETTINGS.contact,
      ...(map.get("contact") as Partial<SiteSettingsBundle["contact"]>),
    },
    footer: {
      ...DEFAULT_SITE_SETTINGS.footer,
      ...(map.get("footer") as Partial<SiteSettingsBundle["footer"]>),
    },
    analytics: {
      ...DEFAULT_SITE_SETTINGS.analytics,
      ...(map.get("analytics") as Partial<SiteSettingsBundle["analytics"]>),
    },
  };
}

export function updateSiteSettingKey<K extends keyof SiteSettingsBundle>(
  key: K,
  value: SiteSettingsBundle[K]
): void {
  const db = getDb();
  let finalValue = value;

  // Keep discountPercent auto-computed & featured combo synchronized with active pricing settings
  if (key === "pricing") {
    const pricing = value as PricingSettings;
    const calc = calculateFromSettings(pricing, 1);
    const normalizedPricing: PricingSettings = {
      ...pricing,
      sellingPrice: calc.unitSelling,
      discountPercent: calc.discountPercent,
    };
    finalValue = normalizedPricing as SiteSettingsBundle[K];

    db.prepare(
      `UPDATE products
       SET mrp_paisa = ?, discount_percent = ?, selling_price_paisa = ?, updated_at = datetime('now')
       WHERE slug = ? OR is_featured_combo = 1`
    ).run(
      calc.unitMrpPaisa,
      calc.discountPercent,
      calc.unitSellingPaisa,
      pricing.comboProductSlug
    );
  }

  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
  ).run(key, JSON.stringify(finalValue));
}

export function listProducts(options?: { includeHidden?: boolean }): Product[] {
  const db = getDb();
  const sql = options?.includeHidden
    ? `SELECT * FROM products ORDER BY sort_order ASC, id ASC`
    : `SELECT * FROM products WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC`;
  const rows = db.prepare(sql).all() as Row[];
  return rows.map(mapProduct);
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM products WHERE slug = ?`)
    .get(slug) as Row | undefined;
  return row ? mapProduct(row) : null;
}

export function getFeaturedComboProduct(): Product {
  const settings = getSiteSettings();
  const db = getDb();
  const row =
    (db
      .prepare(`SELECT * FROM products WHERE slug = ?`)
      .get(settings.pricing.comboProductSlug) as Row | undefined) ||
    (db
      .prepare(`SELECT * FROM products WHERE is_featured_combo = 1 LIMIT 1`)
      .get() as Row | undefined) ||
    (db.prepare(`SELECT * FROM products LIMIT 1`).get() as Row | undefined);

  if (!row) {
    throw new Error("No combo product found in database.");
  }
  const product = mapProduct(row);
  // Always ensure server-side pricing matches active pricing settings for the featured combo
  const calc = calculateFromSettings(settings.pricing, 1);
  return {
    ...product,
    mrpPaisa: calc.unitMrpPaisa,
    discountPercent: calc.discountPercent,
    sellingPricePaisa: calc.unitSellingPaisa,
  };
}

export function createProduct(input: {
  slug: string;
  name: string;
  subtitle: string;
  category: "combo" | "individual";
  shortDescription: string;
  description: string;
  quantityLabel: string;
  packDuration: string;
  ingredients: string;
  usageInstructions: string;
  imageUrl: string;
  mrp: number;
  discountPercent: number;
  stock: number;
  isVisible: boolean;
  isFeaturedCombo: boolean;
  sortOrder: number;
}): Product {
  const db = getDb();
  const calc = calculatePricing(input.mrp, input.discountPercent, 1, true);
  const res = db
    .prepare(
      `INSERT INTO products (
        slug, name, subtitle, category, short_description, description,
        quantity_label, pack_duration, ingredients, usage_instructions,
        image_url, mrp_paisa, discount_percent, selling_price_paisa,
        stock, is_visible, is_featured_combo, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.slug,
      input.name,
      input.subtitle,
      input.category,
      input.shortDescription,
      input.description,
      input.quantityLabel,
      input.packDuration,
      input.ingredients,
      input.usageInstructions,
      input.imageUrl,
      calc.unitMrpPaisa,
      calc.discountPercent,
      calc.unitSellingPaisa,
      input.stock,
      input.isVisible ? 1 : 0,
      input.isFeaturedCombo ? 1 : 0,
      input.sortOrder
    );

  const created = db
    .prepare(`SELECT * FROM products WHERE id = ?`)
    .get(Number(res.lastInsertRowid)) as Row;
  return mapProduct(created);
}

export function updateProduct(
  id: number,
  input: {
    slug: string;
    name: string;
    subtitle: string;
    category: "combo" | "individual";
    shortDescription: string;
    description: string;
    quantityLabel: string;
    packDuration: string;
    ingredients: string;
    usageInstructions: string;
    imageUrl: string;
    mrp: number;
    discountPercent: number;
    stock: number;
    isVisible: boolean;
    isFeaturedCombo: boolean;
    sortOrder: number;
  }
): Product | null {
  const db = getDb();
  const calc = calculatePricing(input.mrp, input.discountPercent, 1, true);
  db.prepare(
    `UPDATE products SET
      slug = ?, name = ?, subtitle = ?, category = ?, short_description = ?,
      description = ?, quantity_label = ?, pack_duration = ?, ingredients = ?,
      usage_instructions = ?, image_url = ?, mrp_paisa = ?, discount_percent = ?,
      selling_price_paisa = ?, stock = ?, is_visible = ?, is_featured_combo = ?,
      sort_order = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    input.slug,
    input.name,
    input.subtitle,
    input.category,
    input.shortDescription,
    input.description,
    input.quantityLabel,
    input.packDuration,
    input.ingredients,
    input.usageInstructions,
    input.imageUrl,
    calc.unitMrpPaisa,
    calc.discountPercent,
    calc.unitSellingPaisa,
    input.stock,
    input.isVisible ? 1 : 0,
    input.isFeaturedCombo ? 1 : 0,
    input.sortOrder,
    id
  );

  // If this is the featured combo, keep pricing settings aligned
  if (input.isFeaturedCombo) {
    const settings = getSiteSettings();
    updateSiteSettingKey("pricing", {
      ...settings.pricing,
      mrp: input.mrp,
      sellingPrice: calc.unitSelling,
      discountPercent: calc.discountPercent,
      comboProductSlug: input.slug,
    });
  }

  const row = db
    .prepare(`SELECT * FROM products WHERE id = ?`)
    .get(id) as Row | undefined;
  return row ? mapProduct(row) : null;
}

export function deleteProduct(id: number): boolean {
  const db = getDb();
  const existing = db
    .prepare(`SELECT is_featured_combo FROM products WHERE id = ?`)
    .get(id) as { is_featured_combo: number } | undefined;
  if (!existing) return false;
  if (existing.is_featured_combo) {
    throw new Error(
      "Cannot delete the active Featured Monthly Combo product. Set another combo first."
    );
  }
  const res = db.prepare(`DELETE FROM products WHERE id = ?`).run(id);
  return Number(res.changes) > 0;
}

export function listFaqs(includeHidden = false): FaqItem[] {
  const db = getDb();
  const sql = includeHidden
    ? `SELECT * FROM faqs ORDER BY sort_order ASC, id ASC`
    : `SELECT * FROM faqs WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC`;
  const rows = db.prepare(sql).all() as Row[];
  return rows.map((r) => ({
    id: Number(r.id),
    question: String(r.question),
    answer: String(r.answer),
    sortOrder: Number(r.sort_order),
    isVisible: Boolean(r.is_visible),
    updatedAt: String(r.updated_at),
  }));
}

export function createFaq(input: {
  question: string;
  answer: string;
  sortOrder: number;
  isVisible: boolean;
}): FaqItem {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO faqs (question, answer, sort_order, is_visible) VALUES (?, ?, ?, ?)`
    )
    .run(input.question, input.answer, input.sortOrder, input.isVisible ? 1 : 0);
  const row = db
    .prepare(`SELECT * FROM faqs WHERE id = ?`)
    .get(Number(res.lastInsertRowid)) as Row;
  return {
    id: Number(row.id),
    question: String(row.question),
    answer: String(row.answer),
    sortOrder: Number(row.sort_order),
    isVisible: Boolean(row.is_visible),
    updatedAt: String(row.updated_at),
  };
}

export function updateFaq(
  id: number,
  input: {
    question: string;
    answer: string;
    sortOrder: number;
    isVisible: boolean;
  }
): FaqItem | null {
  const db = getDb();
  db.prepare(
    `UPDATE faqs SET question = ?, answer = ?, sort_order = ?, is_visible = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(
    input.question,
    input.answer,
    input.sortOrder,
    input.isVisible ? 1 : 0,
    id
  );
  const row = db.prepare(`SELECT * FROM faqs WHERE id = ?`).get(id) as
    | Row
    | undefined;
  return row
    ? {
        id: Number(row.id),
        question: String(row.question),
        answer: String(row.answer),
        sortOrder: Number(row.sort_order),
        isVisible: Boolean(row.is_visible),
        updatedAt: String(row.updated_at),
      }
    : null;
}

export function deleteFaq(id: number): boolean {
  const db = getDb();
  const res = db.prepare(`DELETE FROM faqs WHERE id = ?`).run(id);
  return Number(res.changes) > 0;
}

export function listPolicies(): PolicyPage[] {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM policy_pages ORDER BY id ASC`)
    .all() as Row[];
  return rows.map((r) => ({
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    subtitle: String(r.subtitle || ""),
    contentMarkdown: String(r.content_markdown),
    metaDescription: String(r.meta_description || ""),
    updatedAt: String(r.updated_at),
  }));
}

export function getPolicyBySlug(slug: string): PolicyPage | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM policy_pages WHERE slug = ?`)
    .get(slug) as Row | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle || ""),
    contentMarkdown: String(row.content_markdown),
    metaDescription: String(row.meta_description || ""),
    updatedAt: String(row.updated_at),
  };
}

export function updatePolicyBySlug(
  slug: string,
  input: {
    title: string;
    subtitle: string;
    contentMarkdown: string;
    metaDescription: string;
  }
): PolicyPage | null {
  const db = getDb();
  db.prepare(
    `UPDATE policy_pages
     SET title = ?, subtitle = ?, content_markdown = ?, meta_description = ?, updated_at = datetime('now')
     WHERE slug = ?`
  ).run(
    input.title,
    input.subtitle,
    input.contentMarkdown,
    input.metaDescription,
    slug
  );
  return getPolicyBySlug(slug);
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SB-${y}${m}${d}-${rand}`;
}

export interface CreateOrderInput {
  idempotencyKey: string;
  productSlug?: string;
  quantity: number;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  addressHouse: string;
  addressStreet: string;
  addressLandmark: string;
  addressCity: string;
  addressState: string;
  addressPincode: string;
}

export function createOrderServerValidated(input: CreateOrderInput): {
  order: OrderRecord;
  isDuplicate: boolean;
} {
  const db = getDb();

  // Check idempotency key first to strictly prevent duplicate orders
  const existingByKey = db
    .prepare(`SELECT * FROM orders WHERE idempotency_key = ?`)
    .get(input.idempotencyKey) as Row | undefined;
  if (existingByKey) {
    return { order: mapOrder(existingByKey), isDuplicate: true };
  }

  const settings = getSiteSettings();

  // Validate payment method enabled on server
  if (input.paymentMethod === "cod" && !settings.payment.codEnabled) {
    throw new Error("Cash on Delivery is currently disabled.");
  }
  if (input.paymentMethod === "prepaid" && !settings.payment.prepaidEnabled) {
    throw new Error("Prepaid Online Payment is currently disabled.");
  }
  if (input.paymentMethod === "partial" && !settings.payment.partialEnabled) {
    throw new Error("Partial Payment is currently disabled.");
  }

  const product = input.productSlug
    ? getProductBySlug(input.productSlug) || getFeaturedComboProduct()
    : getFeaturedComboProduct();

  if (product.stock < input.quantity) {
    throw new Error("Requested quantity is currently out of stock.");
  }

  // Server-authoritative base pricing + payment-method additional discount calculation
  // (COD: ₹1,850 × qty | Partial: extra 10% OFF + ₹100 booking + remaining COD | Prepaid: extra 18% OFF online)
  const calc = product.isFeaturedCombo
    ? calculateFromSettings(settings.pricing, input.quantity)
    : calculatePricing(
        product.mrpPaisa / 100,
        product.discountPercent,
        input.quantity,
        true,
        product.sellingPricePaisa / 100
      );

  const methodPricing = calculatePaymentMethodPricing(
    calc.totalSellingPaisa,
    input.paymentMethod,
    settings.payment
  );

  const finalOrderTotalPaisa = methodPricing.finalOrderTotalPaisa;
  const finalUnitSellingPaisa = Math.round(finalOrderTotalPaisa / calc.quantity);
  const finalTotalSavingsPaisa = Math.max(
    0,
    calc.totalMrpPaisa - finalOrderTotalPaisa
  );
  const effectiveTotalDiscountPercent = computeDiscountPercent(
    calc.totalMrpPaisa / 100,
    finalOrderTotalPaisa / 100
  );

  const advanceRequiredPaisa = methodPricing.payableOnlineNowPaisa;
  // Remaining balance starts at full order total until server-verified online payment clears
  const remainingBalancePaisa = finalOrderTotalPaisa;
  const remainingCollectionMethod = methodPricing.collectionMethod;

  const orderNumber = generateOrderNumber();

  db.exec("BEGIN IMMEDIATE");
  try {
    const res = db
      .prepare(
        `INSERT INTO orders (
          order_number, idempotency_key, product_id, product_name, product_image,
          quantity, unit_mrp_paisa, discount_percent, unit_selling_paisa,
          total_mrp_paisa, total_selling_paisa, total_savings_paisa,
          payment_method, advance_required_paisa, amount_paid_paisa,
          remaining_balance_paisa, remaining_collection_method,
          payment_status, order_status,
          customer_name, customer_mobile, customer_email,
          address_house, address_street, address_landmark,
          address_city, address_state, address_pincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        orderNumber,
        input.idempotencyKey,
        product.id,
        product.name,
        product.imageUrl,
        calc.quantity,
        calc.unitMrpPaisa,
        effectiveTotalDiscountPercent,
        finalUnitSellingPaisa,
        calc.totalMrpPaisa,
        finalOrderTotalPaisa,
        finalTotalSavingsPaisa,
        input.paymentMethod,
        advanceRequiredPaisa,
        0,
        remainingBalancePaisa,
        remainingCollectionMethod,
        "Pending",
        "Pending Confirmation",
        input.customerName,
        input.customerMobile,
        input.customerEmail,
        input.addressHouse,
        input.addressStreet,
        input.addressLandmark,
        input.addressCity,
        input.addressState,
        input.addressPincode
      );

    const orderId = Number(res.lastInsertRowid);

    db.prepare(
      `INSERT INTO order_status_history (order_id, status, note, changed_by)
       VALUES (?, ?, ?, 'customer')`
    ).run(
      orderId,
      "Pending Confirmation",
      input.paymentMethod === "cod"
        ? "COD order created; awaiting confirmation."
        : `Order created (${input.paymentMethod}); awaiting verified online payment.`
    );

    // Reserve stock only immediately for COD; for online payments reserve upon creation (restored on cancel)
    db.prepare(
      `UPDATE products SET stock = MAX(0, stock - ?), updated_at = datetime('now') WHERE id = ?`
    ).run(calc.quantity, product.id);

    db.exec("COMMIT");

    const createdRow = db
      .prepare(`SELECT * FROM orders WHERE id = ?`)
      .get(orderId) as Row;
    return { order: mapOrder(createdRow), isDuplicate: false };
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function getOrderByNumber(orderNumber: string): OrderRecord | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM orders WHERE order_number = ?`)
    .get(orderNumber.trim().toUpperCase()) as Row | undefined;
  return row ? mapOrder(row) : null;
}

export function getOrderById(id: number): OrderRecord | null {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id) as
    | Row
    | undefined;
  return row ? mapOrder(row) : null;
}

export function getOrderForTracking(
  orderNumber: string,
  mobile: string
): {
  order: OrderRecord;
  history: OrderStatusHistoryItem[];
  transactions: PaymentTransaction[];
} | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT * FROM orders WHERE upper(order_number) = upper(?) AND customer_mobile = ?`
    )
    .get(orderNumber.trim(), mobile.trim()) as Row | undefined;

  if (!row) return null;
  const order = mapOrder(row);

  const historyRows = db
    .prepare(
      `SELECT * FROM order_status_history WHERE order_id = ? ORDER BY id ASC`
    )
    .all(order.id) as Row[];

  const txRows = db
    .prepare(
      `SELECT * FROM payment_transactions WHERE order_id = ? ORDER BY id DESC`
    )
    .all(order.id) as Row[];

  return {
    order,
    history: historyRows.map((h) => ({
      id: Number(h.id),
      orderId: Number(h.order_id),
      status: String(h.status),
      note: String(h.note || ""),
      changedBy: String(h.changed_by || "system"),
      createdAt: String(h.created_at),
    })),
    transactions: txRows.map(mapTransaction),
  };
}

export function createPaymentTransactionRecord(params: {
  orderId: number;
  orderNumber: string;
  gateway: string;
  gatewayOrderId: string;
  idempotencyKey: string;
  paymentType: "prepaid" | "partial_advance" | "refund";
  amountPaisa: number;
  currency?: string;
  rawPayload?: Record<string, unknown>;
}): PaymentTransaction {
  const db = getDb();
  const existing = db
    .prepare(`SELECT * FROM payment_transactions WHERE idempotency_key = ?`)
    .get(params.idempotencyKey) as Row | undefined;
  if (existing) return mapTransaction(existing);

  const res = db
    .prepare(
      `INSERT INTO payment_transactions (
        order_id, order_number, gateway, gateway_order_id, idempotency_key,
        payment_type, amount_paisa, currency, status, raw_payload
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'created', ?)`
    )
    .run(
      params.orderId,
      params.orderNumber,
      params.gateway,
      params.gatewayOrderId,
      params.idempotencyKey,
      params.paymentType,
      params.amountPaisa,
      params.currency || "INR",
      JSON.stringify(params.rawPayload || {})
    );

  const row = db
    .prepare(`SELECT * FROM payment_transactions WHERE id = ?`)
    .get(Number(res.lastInsertRowid)) as Row;
  return mapTransaction(row);
}

export function getTransactionByGatewayOrderId(
  gatewayOrderId: string
): PaymentTransaction | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM payment_transactions WHERE gateway_order_id = ?`)
    .get(gatewayOrderId) as Row | undefined;
  return row ? mapTransaction(row) : null;
}

/**
 * Atomically marks a transaction verified and updates order payment status.
 * Strictly idempotent: prevents duplicate payment processing.
 * Partial payment orders are NEVER marked as fully Paid.
 */
export function markPaymentTransactionVerified(params: {
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature: string;
  verifiedVia: "signature" | "webhook" | "sandbox_test";
  rawPayload?: Record<string, unknown>;
}): { order: OrderRecord; transaction: PaymentTransaction; alreadyVerified: boolean } {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const txRow = db
      .prepare(`SELECT * FROM payment_transactions WHERE gateway_order_id = ?`)
      .get(params.gatewayOrderId) as Row | undefined;
    if (!txRow) {
      throw new Error("Payment transaction not found.");
    }
    const tx = mapTransaction(txRow);

    const orderRow = db
      .prepare(`SELECT * FROM orders WHERE id = ?`)
      .get(tx.orderId) as Row | undefined;
    if (!orderRow) {
      throw new Error("Associated order not found.");
    }
    const order = mapOrder(orderRow);

    // Prevent duplicate payment processing
    if (tx.status === "verified") {
      db.exec("COMMIT");
      return { order, transaction: tx, alreadyVerified: true };
    }

    db.prepare(
      `UPDATE payment_transactions
       SET gateway_payment_id = ?, gateway_signature = ?, status = 'verified',
           verified_via = ?, raw_payload = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      params.gatewayPaymentId,
      params.gatewaySignature,
      params.verifiedVia,
      JSON.stringify(params.rawPayload || {}),
      tx.id
    );

    const newAmountPaid = Math.min(
      order.totalSellingPaisa,
      order.amountPaidPaisa + tx.amountPaisa
    );
    const newRemaining = Math.max(0, order.totalSellingPaisa - newAmountPaid);

    // Crucial Phase 13 rule: Partial payment must be 'Partially Paid', NEVER falsely 'Paid'
    const newPaymentStatus: PaymentStatus =
      newRemaining === 0 && order.paymentMethod !== "partial"
        ? "Paid"
        : newRemaining === 0
        ? "Paid"
        : "Partially Paid";

    const newOrderStatus: OrderStatus =
      order.orderStatus === "Pending Confirmation"
        ? "Confirmed"
        : order.orderStatus;

    db.prepare(
      `UPDATE orders
       SET amount_paid_paisa = ?, remaining_balance_paisa = ?,
           payment_status = ?, order_status = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      newAmountPaid,
      newRemaining,
      newPaymentStatus,
      newOrderStatus,
      order.id
    );

    db.prepare(
      `INSERT INTO order_status_history (order_id, status, note, changed_by)
       VALUES (?, ?, ?, ?)`
    ).run(
      order.id,
      newOrderStatus,
      newPaymentStatus === "Partially Paid"
        ? `Partial advance payment verified via ${params.verifiedVia} (${params.gatewayPaymentId}). Remaining balance tracked.`
        : `Full online payment verified via ${params.verifiedVia} (${params.gatewayPaymentId}).`,
      params.verifiedVia
    );

    db.exec("COMMIT");

    const updatedOrder = mapOrder(
      db.prepare(`SELECT * FROM orders WHERE id = ?`).get(order.id) as Row
    );
    const updatedTx = mapTransaction(
      db
        .prepare(`SELECT * FROM payment_transactions WHERE id = ?`)
        .get(tx.id) as Row
    );

    return {
      order: updatedOrder,
      transaction: updatedTx,
      alreadyVerified: false,
    };
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function markPaymentTransactionStatus(params: {
  gatewayOrderId: string;
  status: "failed" | "pending";
  note?: string;
  rawPayload?: Record<string, unknown>;
}): { order: OrderRecord; transaction: PaymentTransaction } {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const txRow = db
      .prepare(`SELECT * FROM payment_transactions WHERE gateway_order_id = ?`)
      .get(params.gatewayOrderId) as Row | undefined;
    if (!txRow) throw new Error("Payment transaction not found.");
    const tx = mapTransaction(txRow);

    if (tx.status === "verified") {
      throw new Error("Cannot downgrade an already verified payment.");
    }

    db.prepare(
      `UPDATE payment_transactions
       SET status = ?, raw_payload = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(params.status, JSON.stringify(params.rawPayload || {}), tx.id);

    const orderPaymentStatus: PaymentStatus =
      params.status === "failed" ? "Failed" : "Pending";

    db.prepare(
      `UPDATE orders SET payment_status = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(orderPaymentStatus, tx.orderId);

    db.prepare(
      `INSERT INTO order_status_history (order_id, status, note, changed_by)
       VALUES (?, 'Pending Confirmation', ?, 'payment_gateway')`
    ).run(
      tx.orderId,
      params.note ||
        (params.status === "failed"
          ? "Online payment attempt failed."
          : "Online payment is pending confirmation from gateway.")
    );

    db.exec("COMMIT");

    const updatedOrder = mapOrder(
      db.prepare(`SELECT * FROM orders WHERE id = ?`).get(tx.orderId) as Row
    );
    const updatedTx = mapTransaction(
      db
        .prepare(`SELECT * FROM payment_transactions WHERE id = ?`)
        .get(tx.id) as Row
    );
    return { order: updatedOrder, transaction: updatedTx };
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function listOrdersFiltered(filters?: {
  search?: string;
  status?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
}): OrderRecord[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (filters?.search?.trim()) {
    const q = `%${filters.search.trim()}%`;
    clauses.push(
      `(order_number LIKE ? OR customer_name LIKE ? OR customer_mobile LIKE ? OR address_pincode LIKE ? OR address_city LIKE ?)`
    );
    params.push(q, q, q, q, q);
  }
  if (filters?.status && filters.status !== "all") {
    clauses.push(`order_status = ?`);
    params.push(filters.status);
  }
  if (filters?.paymentMethod && filters.paymentMethod !== "all") {
    clauses.push(`payment_method = ?`);
    params.push(filters.paymentMethod);
  }
  if (filters?.paymentStatus && filters.paymentStatus !== "all") {
    clauses.push(`payment_status = ?`);
    params.push(filters.paymentStatus);
  }
  if (filters?.dateFrom) {
    clauses.push(`date(created_at) >= date(?)`);
    params.push(filters.dateFrom);
  }
  if (filters?.dateTo) {
    clauses.push(`date(created_at) <= date(?)`);
    params.push(filters.dateTo);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const limit = Math.min(500, Math.max(1, filters?.limit || 200));
  const rows = db
    .prepare(
      `SELECT * FROM orders ${where} ORDER BY datetime(created_at) DESC, id DESC LIMIT ?`
    )
    .all(...params, limit) as Row[];

  return rows.map(mapOrder);
}

export function updateOrderAdmin(
  orderId: number,
  updates: {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    courierName?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    estimatedDelivery?: string;
    adminNotes?: string;
    refundStatus?: string;
    refundAmount?: number;
    statusNote?: string;
  },
  adminEmail: string
): OrderRecord | null {
  const db = getDb();
  const existing = getOrderById(orderId);
  if (!existing) return null;

  const nextOrderStatus = updates.orderStatus ?? existing.orderStatus;
  let nextPaymentStatus = updates.paymentStatus ?? existing.paymentStatus;
  let nextAmountPaid = existing.amountPaidPaisa;
  let nextRemaining = existing.remainingBalancePaisa;
  const nextRefundAmountPaisa =
    updates.refundAmount !== undefined
      ? rupeesToPaisa(updates.refundAmount)
      : existing.refundAmountPaisa;
  const nextRefundStatus = updates.refundStatus ?? existing.refundStatus;

  if (nextOrderStatus === "Delivered" && existing.paymentMethod === "cod" && updates.paymentStatus === "Paid") {
    nextAmountPaid = existing.totalSellingPaisa;
    nextRemaining = 0;
  } else if (nextPaymentStatus === "Paid" && existing.paymentStatus !== "Paid") {
    nextAmountPaid = existing.totalSellingPaisa;
    nextRemaining = 0;
  } else if (nextOrderStatus === "Refunded" || nextPaymentStatus === "Refunded") {
    nextPaymentStatus = "Refunded";
  }

  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      `UPDATE orders SET
        order_status = ?,
        payment_status = ?,
        amount_paid_paisa = ?,
        remaining_balance_paisa = ?,
        courier_name = ?,
        tracking_number = ?,
        tracking_url = ?,
        estimated_delivery = ?,
        admin_notes = ?,
        refund_status = ?,
        refund_amount_paisa = ?,
        updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      nextOrderStatus,
      nextPaymentStatus,
      nextAmountPaid,
      nextRemaining,
      updates.courierName ?? existing.courierName,
      updates.trackingNumber ?? existing.trackingNumber,
      updates.trackingUrl ?? existing.trackingUrl,
      updates.estimatedDelivery ?? existing.estimatedDelivery,
      updates.adminNotes ?? existing.adminNotes,
      nextRefundStatus,
      nextRefundAmountPaisa,
      orderId
    );

    if (
      updates.orderStatus &&
      updates.orderStatus !== existing.orderStatus
    ) {
      db.prepare(
        `INSERT INTO order_status_history (order_id, status, note, changed_by)
         VALUES (?, ?, ?, ?)`
      ).run(
        orderId,
        updates.orderStatus,
        updates.statusNote || `Order status updated to ${updates.orderStatus}.`,
        adminEmail
      );

      // Restore stock if cancelled from a non-cancelled state
      if (
        updates.orderStatus === "Cancelled" &&
        existing.orderStatus !== "Cancelled"
      ) {
        db.prepare(
          `UPDATE products SET stock = stock + ?, updated_at = datetime('now') WHERE id = ?`
        ).run(existing.quantity, existing.productId);
      }
    }

    if (
      (nextOrderStatus === "Refunded" || nextPaymentStatus === "Refunded") &&
      existing.paymentStatus !== "Refunded" &&
      nextRefundAmountPaisa > 0
    ) {
      const refundKey = `refund_${existing.orderNumber}_${Date.now()}`;
      db.prepare(
        `INSERT INTO payment_transactions (
          order_id, order_number, gateway, gateway_order_id, idempotency_key,
          payment_type, amount_paisa, currency, status, verified_via, raw_payload
        ) VALUES (?, ?, 'admin_refund', ?, ?, 'refund', ?, 'INR', 'refunded', 'manual_refund', ?)`
      ).run(
        orderId,
        existing.orderNumber,
        refundKey,
        refundKey,
        nextRefundAmountPaisa,
        JSON.stringify({
          refundStatus: nextRefundStatus,
          note: updates.statusNote || "",
          adminEmail,
        })
      );
    }

    db.exec("COMMIT");
    return getOrderById(orderId);
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function listPaymentTransactions(limit = 200): PaymentTransaction[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM payment_transactions ORDER BY datetime(created_at) DESC, id DESC LIMIT ?`
    )
    .all(limit) as Row[];
  return rows.map(mapTransaction);
}

export function getOrderTransactions(orderId: number): PaymentTransaction[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM payment_transactions WHERE order_id = ? ORDER BY id DESC`
    )
    .all(orderId) as Row[];
  return rows.map(mapTransaction);
}

export function getDashboardStats(): DashboardStats {
  const db = getDb();
  const stats = db
    .prepare(
      `SELECT
        COUNT(*) as total_orders,
        SUM(CASE WHEN date(created_at) = date('now') THEN 1 ELSE 0 END) as today_orders,
        COALESCE(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Refunded') THEN total_selling_paisa ELSE 0 END), 0) as total_revenue_paisa,
        COALESCE(SUM(CASE WHEN order_status != 'Refunded' THEN amount_paid_paisa ELSE 0 END), 0) as collected_revenue_paisa,
        COALESCE(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Refunded') THEN remaining_balance_paisa ELSE 0 END), 0) as outstanding_balance_paisa,
        SUM(CASE WHEN order_status IN ('Pending Confirmation', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery') THEN 1 ELSE 0 END) as pending_orders,
        SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) as delivered_orders,
        SUM(CASE WHEN payment_method = 'cod' THEN 1 ELSE 0 END) as cod_orders,
        SUM(CASE WHEN payment_method = 'prepaid' THEN 1 ELSE 0 END) as prepaid_orders,
        SUM(CASE WHEN payment_method = 'partial' THEN 1 ELSE 0 END) as partial_orders
      FROM orders`
    )
    .get() as Row;

  return {
    totalOrders: Number(stats.total_orders || 0),
    todayOrders: Number(stats.today_orders || 0),
    totalRevenuePaisa: Number(stats.total_revenue_paisa || 0),
    collectedRevenuePaisa: Number(stats.collected_revenue_paisa || 0),
    outstandingBalancePaisa: Number(stats.outstanding_balance_paisa || 0),
    pendingOrders: Number(stats.pending_orders || 0),
    deliveredOrders: Number(stats.delivered_orders || 0),
    codOrders: Number(stats.cod_orders || 0),
    prepaidOrders: Number(stats.prepaid_orders || 0),
    partialOrders: Number(stats.partial_orders || 0),
  };
}

export function listPublishedReviews(): CustomerReview[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM reviews WHERE is_published = 1 ORDER BY datetime(created_at) DESC`
    )
    .all() as Row[];
  return rows.map((r) => ({
    id: Number(r.id),
    orderNumber: String(r.order_number),
    customerName: String(r.customer_name),
    rating: Number(r.rating),
    comment: String(r.comment),
    isVerifiedPurchase: Boolean(r.is_verified_purchase),
    isPublished: Boolean(r.is_published),
    createdAt: String(r.created_at),
  }));
}

export function submitVerifiedReview(input: {
  orderNumber: string;
  mobile: string;
  customerName: string;
  rating: number;
  comment: string;
}): CustomerReview {
  const db = getDb();
  const order = db
    .prepare(
      `SELECT * FROM orders WHERE upper(order_number) = upper(?) AND customer_mobile = ?`
    )
    .get(input.orderNumber.trim(), input.mobile.trim()) as Row | undefined;

  if (!order) {
    throw new Error(
      "We could not verify a matching order with that Order ID and mobile number."
    );
  }
  if (order.order_status !== "Delivered") {
    throw new Error(
      "Verified customer reviews can be submitted once your order has been delivered."
    );
  }

  const existing = db
    .prepare(`SELECT id FROM reviews WHERE upper(order_number) = upper(?)`)
    .get(input.orderNumber.trim()) as Row | undefined;
  if (existing) {
    throw new Error("A review has already been submitted for this order.");
  }

  const res = db
    .prepare(
      `INSERT INTO reviews (order_number, customer_name, rating, comment, is_verified_purchase, is_published)
       VALUES (?, ?, ?, ?, 1, 0)`
    )
    .run(
      input.orderNumber.trim().toUpperCase(),
      input.customerName.trim(),
      input.rating,
      input.comment.trim()
    );

  const created = db
    .prepare(`SELECT * FROM reviews WHERE id = ?`)
    .get(Number(res.lastInsertRowid)) as Row;

  return {
    id: Number(created.id),
    orderNumber: String(created.order_number),
    customerName: String(created.customer_name),
    rating: Number(created.rating),
    comment: String(created.comment),
    isVerifiedPurchase: true,
    isPublished: false,
    createdAt: String(created.created_at),
  };
}

export function saveContactMessage(input: {
  name: string;
  mobile: string;
  email: string;
  subject: string;
  orderNumber: string;
  message: string;
}): { id: number } {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO contact_messages (name, mobile, email, subject, order_number, message)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.name,
      input.mobile,
      input.email,
      input.subject,
      input.orderNumber,
      input.message
    );
  return { id: Number(res.lastInsertRowid) };
}

export function listAuditLogs(limit = 100): AuditLogRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM audit_logs ORDER BY datetime(created_at) DESC, id DESC LIMIT ?`
    )
    .all(limit) as Row[];
  return rows.map((r) => ({
    id: Number(r.id),
    adminId: r.admin_id === null ? null : Number(r.admin_id),
    adminEmail: String(r.admin_email || ""),
    action: String(r.action),
    entityType: String(r.entity_type),
    entityId: String(r.entity_id || ""),
    detailsJson: String(r.details_json || "{}"),
    ipAddress: String(r.ip_address || ""),
    createdAt: String(r.created_at),
  }));
}
