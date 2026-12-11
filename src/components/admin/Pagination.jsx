import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/I18nContext";

/** Pagination pilotée par le `meta` renvoyé par le serveur ({ page, totalPages, total }). */
export default function Pagination({ meta, onPage }) {
  const { t } = useI18n();
  if (!meta || meta.totalPages <= 1) return null;

  return (
    <nav className="flex items-center justify-between gap-3 pt-2" aria-label={t("crm.common.pagination")}>
      <p className="text-xs text-gray-500 font-body">{t("crm.common.pageOf", { page: meta.page, pages: meta.totalPages, total: meta.total })}</p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="rounded-xl" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} aria-label={t("crm.common.previous")}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="sm" className="rounded-xl" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)} aria-label={t("crm.common.next")}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </nav>
  );
}
