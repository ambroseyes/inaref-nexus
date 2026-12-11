import React from "react";
import { Outlet } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { hasPermission } from "@/lib/permissions";
import { useI18n } from "@/i18n/I18nContext";

/** Route réservée : affiche « accès refusé » (et non une page vide) quand le rôle n'a pas la permission. */
export default function RequirePermission({ permission }) {
  const { t } = useI18n();
  const { user } = useAuth();

  if (hasPermission(user?.role, permission)) return <Outlet />;

  return (
    <div role="alert" className="flex flex-col items-center justify-center text-center py-20 gap-3">
      <ShieldAlert className="w-10 h-10 text-amber-500" aria-hidden="true" />
      <h2 className="font-heading text-lg font-bold text-synapse-deep">{t("crm.common.forbiddenTitle")}</h2>
      <p className="text-gray-500 text-sm font-body max-w-sm">{t("crm.common.forbiddenBody")}</p>
    </div>
  );
}
