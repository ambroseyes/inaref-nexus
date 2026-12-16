import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";
import * as authApi from "@/lib/authApi";
import MfaCodeField, { TOTP_LENGTH } from "./MfaCodeField";
import RecoveryCodesList from "./RecoveryCodesList";
import { mfaErrorText } from "./mfaErrors";

/**
 * Enrôlement TOTP en trois temps : démarrage → QR code + code de confirmation → codes de récupération.
 * @param {{ challenge?: string, required?: boolean, onComplete: () => void }} props
 * `challenge` : défi d'enrôlement quand la double authentification est obligatoire à la connexion (aucune session
 * encore) ; absent quand l'utilisateur est déjà connecté. `onComplete` est appelé après confirmation de la sauvegarde.
 */
export default function MfaEnrollment({ challenge, required = false, onComplete }) {
  const { t } = useI18n();
  const [step, setStep] = useState("intro"); // intro | scan | recovery
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const start = async () => {
    setError("");
    setLoading(true);
    try {
      setSetup(await authApi.mfaSetup(challenge));
      setStep("scan");
    } catch (err) {
      setError(mfaErrorText(t, err));
    } finally {
      setLoading(false);
    }
  };

  const confirm = async (e) => {
    e.preventDefault();
    if (code.length !== TOTP_LENGTH || loading) return;
    setError("");
    setLoading(true);
    try {
      const result = await authApi.mfaEnable(code, challenge);
      setRecoveryCodes(result.recoveryCodes);
      setSetup(null); // le secret n'est plus conservé en mémoire une fois l'enrôlement confirmé
      setStep("recovery");
    } catch (err) {
      setError(mfaErrorText(t, err));
    } finally {
      setLoading(false);
    }
  };

  const errorBox = error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-body">{error}</div>;

  if (step === "intro") {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-synapse-spark shrink-0" aria-hidden="true" />
          <div>
            {required && <p className="font-body text-sm font-medium text-synapse-deep">{t("mfa.enroll.required")}</p>}
            <p className="text-synapse-slate text-sm font-body mt-1">{t("mfa.enroll.intro")}</p>
          </div>
        </div>
        {errorBox}
        <Button type="button" onClick={start} disabled={loading} className="bg-synapse-deep hover:bg-synapse-deep/90 rounded-xl font-body">
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> {t("mfa.enroll.starting")}</> : t("mfa.enroll.start")}
        </Button>
      </div>
    );
  }

  if (step === "scan") {
    return (
      <form onSubmit={confirm} className="space-y-5">
        <div>
          <p className="font-body text-sm font-medium text-synapse-deep">{t("mfa.enroll.scan")}</p>
          <div role="img" aria-label={t("mfa.enroll.qrAlt")} className="inline-block mt-3 p-3 bg-white border border-gray-200 rounded-xl">
            <QRCodeSVG value={setup.otpauthUrl} size={176} marginSize={2} aria-hidden="true" />
          </div>
          <p className="text-xs text-synapse-slate font-body mt-3">{t("mfa.enroll.manual")}</p>
          <code className="block mt-1 break-all font-mono text-sm text-synapse-deep select-all">{setup.secret}</code>
        </div>
        <div>
          <p className="font-body text-sm font-medium text-synapse-deep mb-2">{t("mfa.enroll.enterCode")}</p>
          <MfaCodeField id="mfa-enroll-code" value={code} onChange={setCode} />
        </div>
        {errorBox}
        <Button type="submit" disabled={code.length !== TOTP_LENGTH || loading} className="bg-synapse-deep hover:bg-synapse-deep/90 rounded-xl font-body">
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> {t("mfa.enroll.confirming")}</> : t("mfa.enroll.confirm")}
        </Button>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-heading text-base font-bold text-synapse-deep">{t("mfa.enroll.recoveryTitle")}</h3>
      <p className="text-sm text-synapse-slate font-body">{t("mfa.enroll.recoveryWarn")}</p>
      <RecoveryCodesList codes={recoveryCodes} />
      <div className="flex items-center gap-2">
        <input id="mfa-saved" type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="w-4 h-4" />
        <label htmlFor="mfa-saved" className="text-sm font-body text-synapse-deep">{t("mfa.enroll.saved")}</label>
      </div>
      <Button type="button" disabled={!saved} onClick={onComplete} className="bg-synapse-deep hover:bg-synapse-deep/90 rounded-xl font-body">{t("mfa.enroll.finish")}</Button>
    </div>
  );
}
