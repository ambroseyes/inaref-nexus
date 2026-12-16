import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n/I18nContext";

export const TOTP_LENGTH = 6;

/** Saisie du code à 6 chiffres : chiffres seulement, clavier numérique, remplissage automatique par l'appareil. */
export default function MfaCodeField({ id, value, onChange, autoFocus = false }) {
  const { t } = useI18n();

  return (
    <div>
      <Label htmlFor={id} className="font-body text-sm font-medium text-synapse-deep">{t("mfa.codeLabel")}</Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, TOTP_LENGTH))}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        maxLength={TOTP_LENGTH}
        placeholder="123456"
        className="mt-1.5 h-12 rounded-xl tracking-[0.4em] text-center text-lg font-mono"
      />
    </div>
  );
}
