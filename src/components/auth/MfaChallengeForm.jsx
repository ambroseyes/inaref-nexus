import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";
import * as authApi from "@/lib/authApi";
import MfaCodeField, { TOTP_LENGTH } from "./MfaCodeField";
import { classifyMfaError, mfaErrorText } from "./mfaErrors";

const MIN_RECOVERY_LENGTH = 8;

/**
 * Seconde étape de la connexion : code de l'application ou code de récupération.
 * `onSuccess` : session ouverte (cookie posé par le serveur). `onExpired(message)` : le défi n'est plus valable.
 */
export default function MfaChallengeForm({ challenge, onSuccess, onExpired, onBack }) {
  const { t } = useI18n();
  const [useRecovery, setUseRecovery] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const ready = useRecovery ? value.trim().length >= MIN_RECOVERY_LENGTH : value.length === TOTP_LENGTH;

  const switchMode = () => {
    setUseRecovery((current) => !current);
    setValue("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ready || loading) return;
    setError("");
    setLoading(true);
    try {
      await authApi.mfaVerify(challenge, useRecovery ? { recoveryCode: value.trim() } : { code: value });
      onSuccess();
    } catch (err) {
      if (classifyMfaError(err).kind === "expired") return onExpired(mfaErrorText(t, err));
      setError(mfaErrorText(t, err));
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-xs space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-synapse-deep">{t("mfa.login.title")}</h2>
        <p className="text-synapse-slate text-sm font-body mt-1">{useRecovery ? t("mfa.login.recoveryIntro") : t("mfa.login.intro")}</p>
      </div>
      {error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-body">{error}</div>}
      {useRecovery ? (
        <div>
          <Label htmlFor="mfa-recovery" className="font-body text-sm font-medium text-synapse-deep">{t("mfa.login.recoveryLabel")}</Label>
          <Input id="mfa-recovery" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" autoFocus maxLength={40} placeholder="ABCD-EFGH-JKLM-NPQR" className="mt-1.5 h-12 rounded-xl font-mono" />
        </div>
      ) : (
        <MfaCodeField id="mfa-code" value={value} onChange={setValue} autoFocus />
      )}
      <Button type="submit" disabled={!ready || loading} className="w-full h-12 bg-synapse-deep hover:bg-synapse-deep/90 rounded-xl font-body">
        {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> {t("mfa.login.submitting")}</> : t("mfa.login.submit")}
      </Button>
      <div className="flex items-center justify-between text-sm font-body">
        <button type="button" onClick={switchMode} className="text-synapse-slate hover:text-synapse-deep underline">
          {useRecovery ? t("mfa.login.useCode") : t("mfa.login.useRecovery")}
        </button>
        <button type="button" onClick={onBack} className="text-synapse-slate hover:text-synapse-deep underline">{t("mfa.back")}</button>
      </div>
    </form>
  );
}
