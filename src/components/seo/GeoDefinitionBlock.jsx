import React from "react";
import { Info } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

export default function GeoDefinitionBlock({ department }) {
  const { t } = useI18n();
  const definitions = t("geo.definitions");
  const text = definitions[department];
  if (!text) return null;

  return (
    <aside aria-label={department} className="my-6 p-5 bg-blue-50 border border-blue-100 rounded-2xl">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-blue-900 font-body leading-relaxed">{text}</p>
          <span className="inline-block mt-2 text-xs text-blue-600 font-body italic">{t("geo.disclaimer")}</span>
        </div>
      </div>
    </aside>
  );
}