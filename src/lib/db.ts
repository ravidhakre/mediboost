import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  DEFAULT_FAQS,
  DEFAULT_POLICIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
} from "./defaults";
import { calculatePricing } from "./pricing";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

declare global {
  // eslint-disable-next-line no-var
  var __staminaBoostDb: DatabaseSync | undefined;
}

function resolveDbPath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.join(process.cwd(), configured);
  }

  // On serverless hosts like Vercel, process.cwd() (/var/task) is read-only.
  // Use the writable OS temp directory (/tmp/stamina-boost/stamina-boost.db).
  if (process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "stamina-boost", "stamina-boost.db");
  }

  return path.join(process.cwd(), "data", "stamina-boost.db");
}

function initializeSchema(db: DatabaseSync): void {
  try {
    db.exec(`PRAGMA journal_mode = WAL;`);
  } catch {
    // Fallback cleanly if filesystem/memory DB does not support WAL
  }

  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'super_admin',
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      ip_address TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'individual',
      short_description TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      quantity_label TEXT NOT NULL DEFAULT '',
      pack_duration TEXT NOT NULL DEFAULT '1 Month',
      ingredients TEXT NOT NULL DEFAULT '',
      usage_instructions TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      mrp_paisa INTEGER NOT NULL,
      discount_percent REAL NOT NULL DEFAULT 0,
      selling_price_paisa INTEGER NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      is_featured_combo INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS policy_pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      content_markdown TEXT NOT NULL,
      meta_description TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      idempotency_key TEXT NOT NULL UNIQUE,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      product_image TEXT NOT NULL DEFAULT '',
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_mrp_paisa INTEGER NOT NULL,
      discount_percent REAL NOT NULL,
      unit_selling_paisa INTEGER NOT NULL,
      total_mrp_paisa INTEGER NOT NULL,
      total_selling_paisa INTEGER NOT NULL,
      total_savings_paisa INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      advance_required_paisa INTEGER NOT NULL DEFAULT 0,
      amount_paid_paisa INTEGER NOT NULL DEFAULT 0,
      remaining_balance_paisa INTEGER NOT NULL DEFAULT 0,
      remaining_collection_method TEXT NOT NULL DEFAULT '',
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      order_status TEXT NOT NULL DEFAULT 'Pending Confirmation',
      customer_name TEXT NOT NULL,
      customer_mobile TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      address_house TEXT NOT NULL,
      address_street TEXT NOT NULL,
      address_landmark TEXT NOT NULL DEFAULT '',
      address_city TEXT NOT NULL,
      address_state TEXT NOT NULL,
      address_pincode TEXT NOT NULL,
      courier_name TEXT NOT NULL DEFAULT '',
      tracking_number TEXT NOT NULL DEFAULT '',
      tracking_url TEXT NOT NULL DEFAULT '',
      estimated_delivery TEXT NOT NULL DEFAULT '',
      admin_notes TEXT NOT NULL DEFAULT '',
      refund_status TEXT NOT NULL DEFAULT 'None',
      refund_amount_paisa INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
    CREATE INDEX IF NOT EXISTS idx_orders_mobile ON orders(customer_mobile);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);

    CREATE TABLE IF NOT EXISTS payment_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      order_number TEXT NOT NULL,
      gateway TEXT NOT NULL,
      gateway_order_id TEXT NOT NULL UNIQUE,
      gateway_payment_id TEXT NOT NULL DEFAULT '',
      gateway_signature TEXT NOT NULL DEFAULT '',
      idempotency_key TEXT NOT NULL UNIQUE,
      payment_type TEXT NOT NULL,
      amount_paisa INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'created',
      verified_via TEXT NOT NULL DEFAULT '',
      raw_payload TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_tx_order ON payment_transactions(order_id);
    CREATE INDEX IF NOT EXISTS idx_tx_gateway_order ON payment_transactions(gateway_order_id);

    CREATE TABLE IF NOT EXISTS order_status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      changed_by TEXT NOT NULL DEFAULT 'system',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      is_verified_purchase INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      order_number TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER,
      admin_email TEXT NOT NULL DEFAULT '',
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL DEFAULT '',
      details_json TEXT NOT NULL DEFAULT '{}',
      ip_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS translations_cache (
      lang TEXT NOT NULL,
      source_hash TEXT NOT NULL,
      source_text TEXT NOT NULL,
      translated_text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (lang, source_hash)
    );
  `);
}

function seedInitialData(db: DatabaseSync): void {
  // 1. Seed default super admin if no admins exist
  const adminCountRow = db
    .prepare("SELECT COUNT(*) as count FROM admins")
    .get() as { count: number };

  if (adminCountRow.count === 0) {
    const email = (
      process.env.ADMIN_DEFAULT_EMAIL || "admin@staminaboost.example"
    ).toLowerCase();
    const password =
      process.env.ADMIN_DEFAULT_PASSWORD || "ChangeMe@StaminaBoost2026!";
    db.prepare(
      `INSERT INTO admins (email, name, role, password_hash, is_active)
       VALUES (?, ?, 'super_admin', ?, 1)`
    ).run(email, "Stamina Boost Admin", hashPassword(password));
  }

  // 2. Seed site settings keys if missing
  const insertSetting = db.prepare(
    `INSERT OR IGNORE INTO site_settings (key, value_json) VALUES (?, ?)`
  );
  const settingsEntries = Object.entries(DEFAULT_SITE_SETTINGS);
  for (const [key, value] of settingsEntries) {
    insertSetting.run(key, JSON.stringify(value));
  }

  // 3. Seed default products if products table is empty
  const productCountRow = db
    .prepare("SELECT COUNT(*) as count FROM products")
    .get() as { count: number };

  if (productCountRow.count === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        slug, name, subtitle, category, short_description, description,
        quantity_label, pack_duration, ingredients, usage_instructions,
        image_url, mrp_paisa, discount_percent, selling_price_paisa,
        stock, is_visible, is_featured_combo, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of DEFAULT_PRODUCTS) {
      const calc = calculatePricing(
        p.mrp,
        p.discountPercent,
        1,
        true,
        p.sellingPrice
      );
      insertProduct.run(
        p.slug,
        p.name,
        p.subtitle,
        p.category,
        p.shortDescription,
        p.description,
        p.quantityLabel,
        p.packDuration,
        p.ingredients,
        p.usageInstructions,
        p.imageUrl,
        calc.unitMrpPaisa,
        calc.discountPercent,
        calc.unitSellingPaisa,
        p.stock,
        p.isVisible ? 1 : 0,
        p.isFeaturedCombo ? 1 : 0,
        p.sortOrder
      );
    }
  }

  // 4. Seed FAQs if empty
  const faqCountRow = db
    .prepare("SELECT COUNT(*) as count FROM faqs")
    .get() as { count: number };

  if (faqCountRow.count === 0) {
    const insertFaq = db.prepare(
      `INSERT INTO faqs (question, answer, sort_order, is_visible) VALUES (?, ?, ?, 1)`
    );
    for (const faq of DEFAULT_FAQS) {
      insertFaq.run(faq.question, faq.answer, faq.sortOrder);
    }
  }

  // 5. Seed Policy pages if missing
  const insertPolicy = db.prepare(`
    INSERT OR IGNORE INTO policy_pages (slug, title, subtitle, content_markdown, meta_description)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const policy of DEFAULT_POLICIES) {
    insertPolicy.run(
      policy.slug,
      policy.title,
      policy.subtitle,
      policy.contentMarkdown,
      policy.metaDescription
    );
  }

  // 6. Auto-upgrade existing v1 local DB (MRP ₹3,179 / ₹953.70 & same-brand product names) to v2 defaults
  migrateLegacyCatalogV2(db);
}

function migrateLegacyCatalogV2(db: DatabaseSync): void {
  const pricingRow = db
    .prepare(`SELECT value_json FROM site_settings WHERE key = 'pricing'`)
    .get() as { value_json: string } | undefined;

  if (!pricingRow) return;
  let parsedPricing: { mrp?: number; sellingPrice?: number } = {};
  try {
    parsedPricing = JSON.parse(pricingRow.value_json);
  } catch {
    return;
  }

  // Only run automatically if DB still holds legacy v1 default MRP (3179) and no explicit v2 sellingPrice
  if (parsedPricing.mrp === 3179 && parsedPricing.sellingPrice === undefined) {
    const upsertSetting = db.prepare(`
      INSERT INTO site_settings (key, value_json, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')
    `);

    for (const key of [
      "pricing",
      "payment",
      "hero",
      "banners",
      "benefits",
      "howToUse",
      "about",
      "footer",
    ] as const) {
      upsertSetting.run(key, JSON.stringify(DEFAULT_SITE_SETTINGS[key]));
    }

    // Update featured combo + legacy individual product names cleanly
    const legacySlugMap: Record<string, (typeof DEFAULT_PRODUCTS)[number]> = {
      "stamina-boost-monthly-combo": DEFAULT_PRODUCTS[0],
      "stamina-boost-oil": DEFAULT_PRODUCTS[1],
      "stamina-boost-powder": DEFAULT_PRODUCTS[2],
      "stamina-boost-capsules": DEFAULT_PRODUCTS[3],
    };

    const updateProductStmt = db.prepare(`
      UPDATE products SET
        slug = ?, name = ?, subtitle = ?, short_description = ?, description = ?,
        quantity_label = ?, ingredients = ?, usage_instructions = ?,
        mrp_paisa = ?, discount_percent = ?, selling_price_paisa = ?,
        updated_at = datetime('now')
      WHERE slug = ?
    `);

    for (const [oldSlug, nextProd] of Object.entries(legacySlugMap)) {
      const calc = calculatePricing(
        nextProd.mrp,
        nextProd.discountPercent,
        1,
        true,
        nextProd.sellingPrice
      );
      updateProductStmt.run(
        nextProd.slug,
        nextProd.name,
        nextProd.subtitle,
        nextProd.shortDescription,
        nextProd.description,
        nextProd.quantityLabel,
        nextProd.ingredients,
        nextProd.usageInstructions,
        calc.unitMrpPaisa,
        calc.discountPercent,
        calc.unitSellingPaisa,
        oldSlug
      );
    }

    // Refresh FAQs and Policies with updated pricing/product copy
    db.prepare(`DELETE FROM faqs`).run();
    const insertFaq = db.prepare(
      `INSERT INTO faqs (question, answer, sort_order, is_visible) VALUES (?, ?, ?, 1)`
    );
    for (const faq of DEFAULT_FAQS) {
      insertFaq.run(faq.question, faq.answer, faq.sortOrder);
    }

    const updatePolicy = db.prepare(`
      UPDATE policy_pages
      SET title = ?, subtitle = ?, content_markdown = ?, meta_description = ?, updated_at = datetime('now')
      WHERE slug = ?
    `);
    for (const policy of DEFAULT_POLICIES) {
      updatePolicy.run(
        policy.title,
        policy.subtitle,
        policy.contentMarkdown,
        policy.metaDescription,
        policy.slug
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (globalThis.__staminaBoostDb) {
    return globalThis.__staminaBoostDb;
  }

  let db: DatabaseSync;
  const preferredPath = resolveDbPath();

  try {
    const dir = path.dirname(preferredPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new DatabaseSync(preferredPath);
  } catch {
    // Fallback to OS temp directory, then in-memory SQLite if filesystem is strictly read-only
    try {
      const tmpPath = path.join(
        os.tmpdir(),
        "stamina-boost",
        "stamina-boost.db"
      );
      const tmpDir = path.dirname(tmpPath);
      if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
      }
      db = new DatabaseSync(tmpPath);
    } catch {
      db = new DatabaseSync(":memory:");
    }
  }

  initializeSchema(db);
  seedInitialData(db);

  globalThis.__staminaBoostDb = db;
  return db;
}
