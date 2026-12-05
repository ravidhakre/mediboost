"use client";

import { Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  getTranslation,
  type LanguageCode,
  SUPPORTED_LANGUAGES,
  type TranslationStrings,
} from "@/lib/i18n";

const STORAGE_KEY = "sb_preferred_lang";
const CACHE_PREFIX = "sb_tx_cache_v1_";
const INDIC_SCRIPT_REGEX = /[\u0900-\u0D7F]/;
const LATIN_WORD_REGEX = /[A-Za-z]{2,}/;

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (code: LanguageCode) => void;
  t: TranslationStrings;
  isTranslating: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: getTranslation("en"),
  isTranslating: false,
});

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (
    tag === "SCRIPT" ||
    tag === "STYLE" ||
    tag === "NOSCRIPT" ||
    tag === "SVG" ||
    tag === "CODE" ||
    tag === "PRE"
  ) {
    return true;
  }
  if (el.closest('[data-no-translate="true"]')) {
    return true;
  }
  return false;
}

function loadLangCache(lang: LanguageCode): Map<string, string> {
  const map = new Map<string, string>();
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${lang}`);
    if (raw) {
      const obj = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(obj)) {
        if (typeof v === "string") map.set(k, v);
      }
    }
  } catch {
    // ignore storage errors
  }
  return map;
}

function persistLangCache(lang: LanguageCode, map: Map<string, string>): void {
  try {
    const entries = Array.from(map.entries()).slice(-800);
    window.localStorage.setItem(
      `${CACHE_PREFIX}${lang}`,
      JSON.stringify(Object.fromEntries(entries))
    );
  } catch {
    // ignore quota errors
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [lang, setLangState] = useState<LanguageCode>("en");
  const [isTranslating, setIsTranslating] = useState(false);

  const originalTextMapRef = useRef<WeakMap<Text, string>>(new WeakMap());
  const lastAppliedTextMapRef = useRef<WeakMap<Text, string>>(new WeakMap());
  const trackedNodesRef = useRef<Set<Text>>(new Set());

  const originalPlaceholderMapRef = useRef<
    WeakMap<HTMLInputElement | HTMLTextAreaElement, string>
  >(new WeakMap());
  const lastAppliedPlaceholderMapRef = useRef<
    WeakMap<HTMLInputElement | HTMLTextAreaElement, string>
  >(new WeakMap());
  const trackedInputsRef = useRef<Set<HTMLInputElement | HTMLTextAreaElement>>(
    new Set()
  );

  const memoryCachesRef = useRef<Map<LanguageCode, Map<string, string>>>(
    new Map()
  );
  const isApplyingRef = useRef(false);
  const activeRunIdRef = useRef(0);

  const getCache = useCallback((code: LanguageCode) => {
    let cache = memoryCachesRef.current.get(code);
    if (!cache) {
      cache = loadLangCache(code);
      memoryCachesRef.current.set(code, cache);
    }
    return cache;
  }, []);

  const restoreEnglishNodes = useCallback(() => {
    isApplyingRef.current = true;
    try {
      for (const node of trackedNodesRef.current) {
        if (!node.isConnected) {
          trackedNodesRef.current.delete(node);
          continue;
        }
        const orig = originalTextMapRef.current.get(node);
        const lastApplied = lastAppliedTextMapRef.current.get(node);
        if (orig !== undefined && node.nodeValue === lastApplied) {
          node.nodeValue = orig;
        }
        lastAppliedTextMapRef.current.delete(node);
      }
      for (const input of trackedInputsRef.current) {
        if (!input.isConnected) {
          trackedInputsRef.current.delete(input);
          continue;
        }
        const orig = originalPlaceholderMapRef.current.get(input);
        const lastApplied = lastAppliedPlaceholderMapRef.current.get(input);
        if (orig !== undefined && input.placeholder === lastApplied) {
          input.placeholder = orig;
        }
        lastAppliedPlaceholderMapRef.current.delete(input);
      }
    } finally {
      isApplyingRef.current = false;
    }
  }, []);

  const translatePage = useCallback(
    async (targetLang: LanguageCode) => {
      if (typeof window === "undefined") return;
      if (pathname?.startsWith("/admin")) return;

      const runId = ++activeRunIdRef.current;

      if (targetLang === "en") {
        restoreEnglishNodes();
        setIsTranslating(false);
        return;
      }

      const cache = getCache(targetLang);

      // Collect all translatable text nodes & input placeholders
      const textTargets: Array<{
        node: Text;
        sourceTrimmed: string;
        leading: string;
        trailing: string;
      }> = [];
      const placeholderTargets: Array<{
        el: HTMLInputElement | HTMLTextAreaElement;
        sourceTrimmed: string;
      }> = [];

      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT
      );

      let current = walker.nextNode();
      while (current) {
        const textNode = current as Text;
        const parentEl = textNode.parentElement;
        if (parentEl && !shouldSkipElement(parentEl)) {
          const currentVal = textNode.nodeValue || "";
          const lastApplied = lastAppliedTextMapRef.current.get(textNode);

          // Refresh source text if this is a new node OR React updated it directly
          let sourceRaw: string;
          if (lastApplied !== undefined && currentVal === lastApplied) {
            sourceRaw = originalTextMapRef.current.get(textNode) || currentVal;
          } else {
            sourceRaw = currentVal;
            originalTextMapRef.current.set(textNode, sourceRaw);
            lastAppliedTextMapRef.current.delete(textNode);
          }

          const trimmed = sourceRaw.trim();
          // Skip pure numbers/symbols OR strings already rendered in Indic script by native i18n
          if (
            trimmed.length > 0 &&
            LATIN_WORD_REGEX.test(trimmed) &&
            !INDIC_SCRIPT_REGEX.test(trimmed)
          ) {
            const leadingMatch = /^\s*/.exec(sourceRaw);
            const trailingMatch = /\s*$/.exec(sourceRaw);
            textTargets.push({
              node: textNode,
              sourceTrimmed: trimmed,
              leading: leadingMatch ? leadingMatch[0] : "",
              trailing: trailingMatch ? trailingMatch[0] : "",
            });
            trackedNodesRef.current.add(textNode);
          }
        }
        current = walker.nextNode();
      }

      const inputs = document.querySelectorAll<
        HTMLInputElement | HTMLTextAreaElement
      >("input[placeholder], textarea[placeholder]");
      inputs.forEach((el) => {
        if (shouldSkipElement(el)) return;
        const curPh = el.placeholder || "";
        const lastApplied = lastAppliedPlaceholderMapRef.current.get(el);
        let sourcePh: string;
        if (lastApplied !== undefined && curPh === lastApplied) {
          sourcePh = originalPlaceholderMapRef.current.get(el) || curPh;
        } else {
          sourcePh = curPh;
          originalPlaceholderMapRef.current.set(el, sourcePh);
          lastAppliedPlaceholderMapRef.current.delete(el);
        }
        const trimmed = sourcePh.trim();
        if (
          trimmed.length > 0 &&
          LATIN_WORD_REGEX.test(trimmed) &&
          !INDIC_SCRIPT_REGEX.test(trimmed)
        ) {
          placeholderTargets.push({ el, sourceTrimmed: trimmed });
          trackedInputsRef.current.add(el);
        }
      });

      const applyCachedNow = () => {
        isApplyingRef.current = true;
        try {
          for (const item of textTargets) {
            const translated = cache.get(item.sourceTrimmed);
            if (translated && item.node.isConnected) {
              const nextVal = `${item.leading}${translated}${item.trailing}`;
              if (item.node.nodeValue !== nextVal) {
                item.node.nodeValue = nextVal;
              }
              lastAppliedTextMapRef.current.set(item.node, nextVal);
            }
          }
          for (const item of placeholderTargets) {
            const translated = cache.get(item.sourceTrimmed);
            if (translated && item.el.isConnected) {
              if (item.el.placeholder !== translated) {
                item.el.placeholder = translated;
              }
              lastAppliedPlaceholderMapRef.current.set(item.el, translated);
            }
          }
        } finally {
          isApplyingRef.current = false;
        }
      };

      // 1. Immediately apply anything already cached (0ms flicker-free!)
      applyCachedNow();

      // 2. Gather unique uncached strings
      const missingSet = new Set<string>();
      for (const item of textTargets) {
        if (!cache.has(item.sourceTrimmed)) missingSet.add(item.sourceTrimmed);
      }
      for (const item of placeholderTargets) {
        if (!cache.has(item.sourceTrimmed)) missingSet.add(item.sourceTrimmed);
      }

      const missingList = Array.from(missingSet);
      if (missingList.length === 0) {
        setIsTranslating(false);
        return;
      }

      setIsTranslating(true);
      try {
        // Send in batches of 120 strings max
        for (let i = 0; i < missingList.length; i += 120) {
          if (activeRunIdRef.current !== runId) return;
          const batch = missingList.slice(i, i + 120);
          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              targetLang,
              texts: batch,
            }),
          });
          if (!res.ok) continue;
          const data = (await res.json()) as {
            translations?: Record<string, string>;
          };
          if (activeRunIdRef.current !== runId) return;
          if (data.translations) {
            for (const [src, translated] of Object.entries(data.translations)) {
              if (translated) cache.set(src, translated);
            }
            applyCachedNow();
          }
        }
        persistLangCache(targetLang, cache);
      } catch {
        // Gracefully keep UI usable if translation request fails offline
      } finally {
        if (activeRunIdRef.current === runId) {
          setIsTranslating(false);
        }
      }
    },
    [getCache, pathname, restoreEnglishNodes]
  );

  // Load saved language on initial mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        STORAGE_KEY
      ) as LanguageCode | null;
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        setLangState(saved);
        document.documentElement.lang = `${saved}-IN`;
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  // Re-translate automatically on language change, route change, or dynamic DOM updates (accordions, drawers, checkout toggles)
  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    const timer = window.setTimeout(() => {
      translatePage(lang);
    }, 60);

    if (lang === "en") {
      return () => window.clearTimeout(timer);
    }

    let debounceId: number | null = null;
    const observer = new MutationObserver(() => {
      if (isApplyingRef.current) return;
      if (debounceId !== null) window.clearTimeout(debounceId);
      debounceId = window.setTimeout(() => {
        translatePage(lang);
      }, 160);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      window.clearTimeout(timer);
      if (debounceId !== null) window.clearTimeout(debounceId);
      observer.disconnect();
    };
  }, [lang, pathname, translatePage]);

  const setLang = useCallback((code: LanguageCode) => {
    setLangState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
      document.documentElement.lang = `${code}-IN`;
    } catch {
      // ignore
    }
  }, []);

  const currentLangInfo =
    SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t: getTranslation(lang), isTranslating }}
    >
      {children}
      {isTranslating && (
        <div
          data-no-translate="true"
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-[#F47718]/40 bg-[#073F30] px-4 py-2 text-xs font-bold text-[#FFF8ED] shadow-luxury lg:bottom-5"
        >
          <Globe className="h-3.5 w-3.5 animate-spin text-[#F47718]" />
          <span>Translating to {currentLangInfo.nativeName}...</span>
        </div>
      )}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
