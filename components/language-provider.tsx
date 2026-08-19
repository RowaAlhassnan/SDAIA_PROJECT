"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import {
  dirOf,
  translate,
  tx,
  type DictKey,
  type Lang,
  type Localized,
} from "@/lib/i18n";

const STORAGE_KEY = "lq:lang";

interface LanguageContextValue {
  lang: Lang;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  /** Interface copy, by dictionary key. */
  t: (key: DictKey, params?: Record<string, string | number>) => string;
  /** Game content that ships as an { en, ar } pair. */
  tl: (value: Localized) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used inside <LanguageProvider>");
  return ctx;
}

/** useLayoutEffect on the client, useEffect on the server (no SSR warning). */
const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Server and first client render both start at "en" so hydration matches.
  // The stored choice is applied in a layout effect — before the browser
  // paints — so an Arabic reader never sees a frame of English.
  const [lang, setLangState] = useState<Lang>("en");

  useIsoLayoutEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const initial: Lang =
      stored === "ar" || stored === "en"
        ? stored
        : navigator.language?.toLowerCase().startsWith("ar")
          ? "ar"
          : "en";
    setLangState(initial);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dirOf(lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode — the choice just won't persist */
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir: dirOf(lang),
      isRtl: lang === "ar",
      setLang,
      toggleLang: () => setLang(lang === "ar" ? "en" : "ar"),
      t: (key, params) => translate(lang, key, params),
      tl: (v) => tx(v, lang),
    }),
    [lang, setLang]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

/** Header/landing control for switching languages. */
export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  return (
    <div
      className={`flex items-center gap-0.5 rounded-lg border border-edge bg-black/30 p-0.5 ${className}`}
      title={t("shell.langTip")}
    >
      {(["en", "ar"] as const).map((id) => (
        <button
          key={id}
          onClick={() => setLang(id)}
          aria-pressed={lang === id}
          lang={id}
          className={`cursor-pointer rounded-md px-2 py-1 text-xs font-semibold transition ${
            lang === id
              ? "bg-gold/20 text-gold"
              : "text-muted hover:bg-white/5 hover:text-parchment"
          }`}
        >
          {id === "en" ? "EN" : "ع"}
        </button>
      ))}
    </div>
  );
}
