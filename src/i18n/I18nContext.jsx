import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import fr from "@/locales/fr.json";
import en from "@/locales/en.json";
import pagesFr from "@/locales/pages.fr.json";
import pagesEn from "@/locales/pages.en.json";
import crmFr from "@/locales/crm.fr.json";
import crmEn from "@/locales/crm.en.json";
import searchFr from "@/locales/search.fr.json";
import searchEn from "@/locales/search.en.json";

import newsletterFr from "@/locales/newsletter.fr.json";
import newsletterEn from "@/locales/newsletter.en.json";
import mfaFr from "@/locales/mfa.fr.json";
import mfaEn from "@/locales/mfa.en.json";

const translations = { fr: { ...fr, ...pagesFr, ...crmFr, ...searchFr, ...newsletterFr, ...mfaFr }, en: { ...en, ...pagesEn, ...crmEn, ...searchEn, ...newsletterEn, ...mfaEn } };
const STORAGE_KEY = "inaref_lang";
const SUPPORTED = ["fr", "en"];

function detectLocale() {
  if (typeof window === "undefined") return "fr";
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED.includes(stored)) return stored;
  } catch {}
  const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "fr"]);
  for (const lang of langs) {
    const l = (lang || "").toLowerCase();
    if (l.startsWith("en")) return "en";
    if (l.startsWith("fr")) return "fr";
  }
  return "fr";
}

const I18nContext = createContext(null);

function resolve(dict, key) {
  if (!dict || !key) return undefined;
  return key.split(".").reduce((acc, part) => (acc == null ? acc : acc[part]), dict);
}

function interpolate(str, params) {
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? String(params[k]) : `{${k}}`));
}

export function I18nProvider({ children }) {
  const [locale, setLocaleState] = useState(() => detectLocale());

  useEffect(() => {
    document.documentElement.lang = locale;
    try { localStorage.setItem(STORAGE_KEY, locale); } catch {}
  }, [locale]);

  const setLocale = useCallback((l) => { if (SUPPORTED.includes(l)) setLocaleState(l); }, []);

  const t = useCallback((key, params) => {
    const val = resolve(translations[locale], key);
    if (val == null) return key;
    if (typeof val === "string") return interpolate(val, params);
    return val;
  }, [locale]);

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) return { locale: "fr", setLocale: () => {}, t: (k) => k };
  return ctx;
}