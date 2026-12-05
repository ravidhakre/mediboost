# STAMINA BOOST — Premium D2C Men's Wellness E-Commerce Application

A full-stack, mobile-first D2C e-commerce platform built for **STAMINA BOOST** (Men's Wellness Monthly Combo: Wellness Oil, Herbal Powder, and Capsules).

## Key Features

- **Luxury Brand Identity & Original Product Graphics**: Strictly follows the approved Forest Green (`#073F30`), Supporting Green (`#145B43`), Vibrant Orange (`#F47718`), Light Orange (`#FFF0DF`), Warm Ivory (`#FFF8ED`), Pure White (`#FFFFFF`), and Charcoal (`#252A27`) palette with custom SVG brand logos and original studio product photography in `public/images/`.
- **Dynamic Server-Validated Pricing**: Default Monthly Combo pricing (`MRP ₹3,179`, `70% OFF`, `Selling Price ₹953.70`, `Savings ₹2,225.30`) is calculated in exact integer paisa on the server—never silently rounded—and synchronized across the landing page, pricing section, checkout, order confirmation, and admin panel.
- **Dedicated Checkout (`/checkout`)**:
  - Live quantity selector and transparent order summary.
  - Strict Indian mobile number (10-digit starting 6–9) and 6-digit PIN code validation.
  - Idempotency key deduplication to prevent duplicate orders and duplicate payment processing.
  - **Cash on Delivery (COD)**: Independent of the payment gateway (`Order Status: Pending Confirmation`, `Payment Status: Pending`).
  - **Prepaid Online Payment**: Server-side gateway order creation + cryptographic signature & webhook verification.
  - **Partial Payment**: Admin-configurable fixed or percentage advance + minimum advance enforcement; marks order `Partially Paid` (never falsely marked `Paid`) and displays the exact remaining balance and collection method.
- **Order Tracking (`/track-order`)**: Customers verify with Order ID + registered 10-digit mobile number to view live order status, payment status, remaining balance, courier tracking, and status timeline.
- **Complete Protected Admin Panel (`/admin`)**:
  - Scrypt-hashed credentials, HMAC-signed database sessions, HTTP-only cookies, role hierarchy (`super_admin`, `manager`, `support`), and security audit logs.
  - Dashboard KPIs, Order Management with search/filters/refunds/tracking/CSV export, Product CRUD with image uploads, Pricing & Offer settings, Payment & Partial Payment configuration, Website Content/Banner/FAQ/Legal Policy CMS.
- **Legal, Policy & SEO Ready**: Dedicated editable pages for `/about`, `/contact`, `/faqs`, `/track-order`, `/privacy-policy`, `/terms-and-conditions`, `/shipping-policy`, `/cancellation-policy`, `/return-refund-policy`, and `/disclaimer`, plus `sitemap.xml`, `robots.txt`, Open Graph metadata, consent-aware GA4/Meta Pixel placeholders, and genuine Product JSON-LD structured data.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, React 19, TypeScript)
- **Styling**: Tailwind CSS v4
- **Database**: SQLite via Node.js 24 native `node:sqlite` (`DatabaseSync`, WAL mode, ACID transactions)
- **Validation**: Zod (shared client & server schemas)
- **Icons**: Lucide React

---

## Installation & Local Development

### Prerequisites
- **Node.js 22.13+ or Node.js 24+** (native `node:sqlite` support)
- **npm 10+**

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and update secrets before running:
```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site origin (e.g. `https://yourdomain.in` or `http://localhost:3000`) |
| `DATABASE_PATH` | Optional | SQLite database file path (defaults to `./data/stamina-boost.db`) |
| `ADMIN_SESSION_SECRET` | Yes | Strong random 64-char secret used to HMAC-sign admin session tokens |
| `ADMIN_DEFAULT_EMAIL` | Yes | Initial super admin login email seeded on first startup |
| `ADMIN_DEFAULT_PASSWORD` | Yes | Initial super admin password (hashed via `scrypt` on seed; change immediately for production) |
| `PAYMENT_GATEWAY` | Yes | `sandbox` (dev only), `razorpay`, `cashfree`, or `custom` |
| `PAYMENT_KEY` | For live payments | Public/API Key ID from payment gateway (never commit secrets) |
| `PAYMENT_SECRET` | For live payments | Server-only API secret key for order creation & HMAC verification |
| `PAYMENT_WEBHOOK_SECRET` | For live payments | Webhook signing secret verified in `/api/payments/webhook` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`) |
| `NEXT_PUBLIC_META_PIXEL_ID` | Optional | Meta Pixel ID |

### 3. Database Setup
No manual migration step is required. On first server startup, `src/lib/db.ts` automatically:
1. Creates `./data/stamina-boost.db` in WAL mode with foreign keys enabled.
2. Initializes all 12 tables (`admins`, `admin_sessions`, `products`, `site_settings`, `faqs`, `policy_pages`, `orders`, `payment_transactions`, `order_status_history`, `reviews`, `contact_messages`, `audit_logs`).
3. Seeds the default admin user, Monthly Combo + individual Oil/Powder/Capsules products, default ₹3,179 / 70% OFF pricing, all 11 FAQs, and all 6 legal policy templates.

### 4. Run Local Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Admin Login Setup

1. Navigate to [http://localhost:3000/admin](http://localhost:3000/admin).
2. Sign in with the credentials configured in `.env.local` (`ADMIN_DEFAULT_EMAIL` / `ADMIN_DEFAULT_PASSWORD`).
   - Local development default in `.env.local`:
     - Email: `admin@staminaboost.example`
     - Password: `ChangeMe@StaminaBoost2026!`
3. Before going live in production:
   - Set a strong unique `ADMIN_SESSION_SECRET` and `ADMIN_DEFAULT_PASSWORD`.
   - Open **Content & Policies → Contact, Footer & Analytics** and replace all `[INSERT ...]` placeholders with verified business registration, GSTIN, manufacturer, regulatory licence, and grievance officer details.
   - Update each product's verified ingredients, net quantity, and manufacturer usage instructions under **Products**.

---

## Payment Gateway Setup

### Sandbox / Test Mode (Development Only)
- When `PAYMENT_GATEWAY=sandbox` and `NODE_ENV !== "production"`, online Prepaid and Partial Payment flows display a clearly marked **Sandbox / Test Payment Gateway** modal that exercises genuine server-side HMAC signature verification, transaction recording, failed payment handling, and pending payment states.
- **Production Safety Guard**: When `NODE_ENV=production`, sandbox payment mode is automatically disabled and will never simulate successful payments. Cash on Delivery continues to operate independently.

### Enabling Live Razorpay
1. Set environment variables on your production host:
   ```env
   PAYMENT_GATEWAY=razorpay
   PAYMENT_KEY=rzp_live_xxxxxxxx
   PAYMENT_SECRET=your_razorpay_secret
   PAYMENT_WEBHOOK_SECRET=your_webhook_secret
   ```
2. Configure your Razorpay Dashboard webhook URL to point to:
   `https://yourdomain.in/api/payments/webhook`
   Enable events: `payment.captured`, `order.paid`, and `payment.failed`.

---

## Production Deployment

1. Build and verify:
   ```bash
   npm run typecheck
   npm run build
   ```
2. Start the production server:
   ```bash
   npm run start
   ```
3. Ensure persistent disk storage is mounted for `DATABASE_PATH` (`./data/`) and uploaded product images (`./public/uploads/`), or back up the SQLite file on a regular schedule.
4. Serve behind HTTPS (reverse proxy such as Nginx, Caddy, or a managed Node host) so HTTP-only `Secure` admin session cookies and payment webhooks operate over TLS.
