import React from "react";
import { useI18n } from "@/i18n/I18nContext";

const LANGS = [
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
];

export default function LanguageSwitcher({ className = "" }) {
  const { locale, setLocale } = useI18n();
  return (
    <div className={`inline-flex items-center rounded-full border border-border/60 bg-white p-0.5 text-xs font-body font-medium ${className}`} role="group" aria-label="Language switcher">
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => setLocale(l.code)}
          aria-label={l.code === "fr" ? "Français" : "English"}
          aria-pressed={locale === l.code}
          className={`px-2.5 py-1 rounded-full transition-colors ${locale === l.code ? "bg-synapse-deep text-white" : "text-synapse-slate hover:text-synapse-deep"}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}