import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Affiche l'état d'une requête react-query : chargement, ERREUR (avec bouton « Réessayer »), vide, ou le contenu.
 * Une erreur n'est jamais présentée comme une liste vide.
 */
/** @param {{ query: any, isEmpty?: boolean, emptyLabel?: string, children: any }} props */
export default function QueryState({ query, isEmpty, emptyLabel, children }) {
  const { t } = useI18n();

  if (query.isLoading) {
    return (
      <div className="flex justify-center py-16" role="status" aria-label={t("crm.common.loading")}>
        <div className="w-7 h-7 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="bg-red-50 border border-red-100 rounded-2xl p-6 flex flex-col items-center text-center gap-3">
        <AlertTriangle className="w-8 h-8 text-red-500" aria-hidden="true" />
        <div>
          <p className="font-medium text-red-700 font-body">{t("crm.common.loadError")}</p>
          <p className="text-xs text-red-600/80 font-body mt-1">{query.error?.message}</p>
        </div>
        <Button onClick={() => query.refetch()} variant="outline" className="rounded-xl font-body text-sm">
          <RefreshCw className="w-4 h-4 mr-1.5" /> {t("crm.common.retry")}
        </Button>
      </div>
    );
  }

  if (isEmpty) return <div className="text-center py-12 text-gray-400 font-body">{emptyLabel}</div>;

  return children;
}
