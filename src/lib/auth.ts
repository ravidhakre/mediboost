import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, verifyPassword } from "./db";
import type { AdminUser } from "./types";

export const ADMIN_COOKIE_NAME = "sb_admin_session";
const SESSION_TTL_HOURS = 12;

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "dev-only-fallback-secret-change-in-production"
  );
}

function hashSessionToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("hex");
}

export function createAdminSession(
  adminId: number,
  ipAddress = "",
  userAgent = ""
): { rawToken: string; expiresAt: Date } {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000);

  // Clean up expired sessions opportunistically
  db.prepare(`DELETE FROM admin_sessions WHERE expires_at <= datetime('now')`).run();

  db.prepare(
    `INSERT INTO admin_sessions (admin_id, token_hash, expires_at, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?)`
  ).run(adminId, tokenHash, expiresAt.toISOString(), ipAddress, userAgent.slice(0, 250));

  return { rawToken, expiresAt };
}

export function authenticateAdminCredentials(
  email: string,
  password: string
): AdminUser | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, email, name, role, password_hash, is_active, created_at
       FROM admins WHERE lower(email) = lower(?)`
    )
    .get(email.trim()) as
    | {
        id: number;
        email: string;
        name: string;
        role: "super_admin" | "manager" | "support";
        password_hash: string;
        is_active: number;
        created_at: string;
      }
    | undefined;

  if (!row || !row.is_active) return null;
  if (!verifyPassword(password, row.password_hash)) return null;

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const db = getDb();
  const tokenHash = hashSessionToken(rawToken);

  const row = db
    .prepare(
      `SELECT a.id, a.email, a.name, a.role, a.is_active, a.created_at, s.expires_at
       FROM admin_sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as
    | {
        id: number;
        email: string;
        name: string;
        role: "super_admin" | "manager" | "support";
        is_active: number;
        created_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row || !row.is_active) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`).run(tokenHash);
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!rawToken) return;

  const db = getDb();
  const tokenHash = hashSessionToken(rawToken);
  db.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`).run(tokenHash);
}

export function hasAdminPermission(
  admin: AdminUser,
  requiredRole: "support" | "manager" | "super_admin"
): boolean {
  const hierarchy: Record<AdminUser["role"], number> = {
    support: 1,
    manager: 2,
    super_admin: 3,
  };
  return hierarchy[admin.role] >= hierarchy[requiredRole];
}

export function logAdminAction(params: {
  admin: AdminUser | null;
  action: string;
  entityType: string;
  entityId?: string | number;
  details?: Record<string, unknown>;
  ipAddress?: string;
}): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO audit_logs (admin_id, admin_email, action, entity_type, entity_id, details_json, ip_address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    params.admin?.id ?? null,
    params.admin?.email ?? "system",
    params.action,
    params.entityType,
    String(params.entityId ?? ""),
    JSON.stringify(params.details ?? {}),
    params.ipAddress ?? ""
  );
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}
