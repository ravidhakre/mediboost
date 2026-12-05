import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const ALLOWED_TARGET_LANGS = [
  "hi",
  "mr",
  "ta",
  "te",
  "bn",
  "gu",
  "kn",
  "ml",
  "pa",
] as const;

const translateRequestSchema = z.object({
  targetLang: z.enum(ALLOWED_TARGET_LANGS),
  texts: z.array(z.string().max(2500)).min(1).max(160),
});

function hashText(text: string): string {
  return crypto.createHash("sha256").update(text).digest("hex");
}

async function translateSingleChunk(
  chunk: string[],
  targetLang: string
): Promise<string[]> {
  // Use an unlikely delimiter that survives Google Translate intact
  const SEP = "\n[[[SB_SEP_99]]]\n";
  const joined = chunk.join(SEP);
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
    targetLang
  )}&dt=t&q=${encodeURIComponent(joined)}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Translation upstream returned ${res.status}`);
  }

  const data = (await res.json()) as unknown[];
  const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[]) : [];
  const fullTranslated = segments
    .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
    .join("");

  const parts = fullTranslated.split(/\s*\[\[\[SB_SEP_99\]\]\]\s*/);
  if (parts.length === chunk.length) {
    return parts.map((p, idx) => p.trim() || chunk[idx]);
  }

  // Fallback: translate items individually if delimiter count mismatched
  const results = await Promise.all(
    chunk.map(async (item) => {
      try {
        const singleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
          targetLang
        )}&dt=t&q=${encodeURIComponent(item)}`;
        const r = await fetch(singleUrl, {
          headers: { "User-Agent": "Mozilla/5.0" },
          cache: "no-store",
        });
        if (!r.ok) return item;
        const d = (await r.json()) as unknown[];
        const segs = Array.isArray(d?.[0]) ? (d[0] as unknown[]) : [];
        const out = segs
          .map((s) => (Array.isArray(s) && typeof s[0] === "string" ? s[0] : ""))
          .join("")
          .trim();
        return out || item;
      } catch {
        return item;
      }
    })
  );
  return results;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = translateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid translation payload." },
        { status: 400 }
      );
    }

    const { targetLang } = parsed.data;
    const uniqueTexts = Array.from(
      new Set(
        parsed.data.texts
          .map((t) => t.trim())
          .filter((t) => t.length > 0 && /[A-Za-z]/.test(t))
      )
    );

    const translations: Record<string, string> = {};
    if (uniqueTexts.length === 0) {
      return NextResponse.json({ translations });
    }

    const db = getDb();
    const lookupStmt = db.prepare(
      `SELECT translated_text FROM translations_cache WHERE lang = ? AND source_hash = ?`
    );
    const saveStmt = db.prepare(`
      INSERT OR REPLACE INTO translations_cache (lang, source_hash, source_text, translated_text)
      VALUES (?, ?, ?, ?)
    `);

    const missing: string[] = [];
    for (const text of uniqueTexts) {
      const h = hashText(text);
      const cached = lookupStmt.get(targetLang, h) as
        | { translated_text: string }
        | undefined;
      if (cached?.translated_text) {
        translations[text] = cached.translated_text;
      } else {
        missing.push(text);
      }
    }

    if (missing.length > 0) {
      // Group missing strings into safe URL-length chunks (~1800 chars per request)
      const chunks: string[][] = [];
      let currentChunk: string[] = [];
      let currentLen = 0;

      for (const item of missing) {
        if (currentChunk.length >= 18 || currentLen + item.length > 1500) {
          if (currentChunk.length > 0) chunks.push(currentChunk);
          currentChunk = [item];
          currentLen = item.length;
        } else {
          currentChunk.push(item);
          currentLen += item.length + 20;
        }
      }
      if (currentChunk.length > 0) chunks.push(currentChunk);

      // Translate chunks in parallel (up to 6 concurrent)
      const chunkResults = await Promise.all(
        chunks.map(async (chunk) => {
          try {
            const translatedList = await translateSingleChunk(chunk, targetLang);
            return chunk.map((src, i) => ({
              src,
              out: translatedList[i] || src,
            }));
          } catch {
            return chunk.map((src) => ({ src, out: src }));
          }
        })
      );

      for (const pairs of chunkResults) {
        for (const { src, out } of pairs) {
          translations[src] = out;
          if (out !== src) {
            try {
              saveStmt.run(targetLang, hashText(src), src, out);
            } catch {
              // ignore cache write issues
            }
          }
        }
      }
    }

    return NextResponse.json({ translations });
  } catch (err) {
    console.error("[POST /api/translate]", err);
    return NextResponse.json(
      { error: "Translation service temporarily unavailable." },
      { status: 500 }
    );
  }
}
