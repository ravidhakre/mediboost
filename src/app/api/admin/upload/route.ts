import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  extractClientIp,
  getCurrentAdmin,
  hasAdminPermission,
  logAdminAction,
} from "@/lib/auth";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasAdminPermission(admin, "manager")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach an image file." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const uploadsDir =
      process.env.VERCEL === "1"
        ? path.join(os.tmpdir(), "stamina-boost-uploads")
        : path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filename = `sb-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    fs.writeFileSync(path.join(uploadsDir, filename), bytes);

    const url = `/api/uploads/${filename}`;
    logAdminAction({
      admin,
      action: "IMAGE_UPLOADED",
      entityType: "media",
      entityId: filename,
      details: { size: file.size, type: file.type },
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ url, filename }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/upload]", err);
    return NextResponse.json(
      { error: "Image upload failed." },
      { status: 500 }
    );
  }
}
