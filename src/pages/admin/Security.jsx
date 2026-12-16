import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";
import { useAuth } from "@/lib/AuthContext";
import * as authApi from "@/lib/authApi";
import MfaCodeField, { TOTP_LENGTH } from "@/components/auth/MfaCodeField";
import MfaEnrollment from "@/components/auth/MfaEnrollment";
import RecoveryCodesList from "@/components/auth/RecoveryCodesList";
import { mfaErrorText } from "@/components/auth/mfaErrors";

const LOGIN_PATH = "/admin/login";

function RegenerateCodes() {
  const { t } = useI18n();
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (code.length !== TOTP_LENGTH || loading) return;
    setError("");
    setLoading(true);
    try {
      const result = await authApi.mfaRegenerateRecoveryCodes(code);
      setCodes(result.recoveryCodes);
      setCode("");
    } catch (err) {
      setError(mfaErrorText(t, err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="mfa-recovery-title" className="bg-white rounded-2xl p-6 shadow-xs space-y-4">
      <div>
        <h3 id="mfa-recovery-title" className="font-heading text-base font-bold text-synapse-deep">{t("mfa.security.recoverySection")}</h3>
        <p className="text-sm text-synapse-slate font-body mt-1">{t("mfa.security.recoveryHelp")}</p>
      </div>
      <form onSubmit={submit} className="space-y-3 max-w-xs">
        {error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-body">{error}</div>}
        <MfaCodeField id="mfa-regenerate-code" value={code} onChange={setCode} />
        <Button type="submit" disabled={code.length !== TOTP_LENGTH || loading} className="bg-synapse-deep hover:bg-synapse-deep/90 rounded-xl font-body">
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> {t("mfa.security.regenerating")}</> : t("mfa.security.regenerate")}
        </Button>
      </form>
      {codes && <RecoveryCodesList codes={codes} />}
    </section>
  );
}

function DisableMfa() {
  const { t } = useI18n();
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!password || code.length !== TOTP_LENGTH || loading) return;
    setError("");
    setLoading(true);
    try {
      await authApi.mfaDisable(password, { code });
      window.location.href = LOGIN_PATH; // toutes les sessions sont révoquées par le serveur
    } catch (err) {
      setError(mfaErrorText(t, err, "mfa.errors.forbiddenDisable"));
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="mfa-disable-title" className="bg-white rounded-2xl p-6 shadow-xs space-y-4">
      <div>
        <h3 id="mfa-disable-title" className="font-heading text-base font-bold text-synapse-deep">{t("mfa.security.disableSection")}</h3>
        <p className="text-sm text-synapse-slate font-body mt-1">{t("mfa.security.disableHelp")}</p>
      </div>
      <form onSubmit={submit} className="space-y-3 max-w-xs">
        {error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-body">{error}</div>}
        <div>
          <Label htmlFor="mfa-disable-password" className="font-body text-sm font-medium text-synapse-deep">{t("mfa.security.password")}</Label>
          <Input id="mfa-disable-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 h-12 rounded-xl" />
        </div>
        <MfaCodeField id="mfa-disable-code" value={code} onChange={setCode} />
        <Button type="submit" variant="outline" disabled={!password || code.length !== TOTP_LENGTH || loading} className="rounded-xl font-body text-red-600 border-red-200 hover:bg-red-50">
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> {t("mfa.security.disabling")}</> : t("mfa.security.disable")}
        </Button>
      </form>
    </section>
  );
}

/** Page « Sécurité du compte » : état de la double authentification, enrôlement, codes de récupération, désactivation. */
export default function Security() {
  const { t } = useI18n();
  const { user, checkUserAuth } = useAuth();
  const [enrolling, setEnrolling] = useState(false);
  const enabled = Boolean(user?.mfaEnabled);

  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="font-heading text-xl font-bold text-synapse-deep">{t("mfa.security.title")}</h2>

      <div className="bg-white rounded-2xl p-6 shadow-xs space-y-4">
        <p className={`flex items-center gap-2 font-body font-medium ${enabled ? "text-emerald-700" : "text-amber-700"}`}>
          {enabled ? <ShieldCheck className="w-5 h-5" aria-hidden="true" /> : <ShieldOff className="w-5 h-5" aria-hidden="true" />}
          {enabled ? t("mfa.security.on") : t("mfa.security.off")}
        </p>
        {!enabled && !enrolling && (
          <>
            <p className="text-sm text-synapse-slate font-body">{t("mfa.security.offHelp")}</p>
            <Button type="button" onClick={() => setEnrolling(true)} className="bg-synapse-deep hover:bg-synapse-deep/90 rounded-xl font-body">{t("mfa.security.enable")}</Button>
          </>
        )}
        {!enabled && enrolling && (
          <MfaEnrollment onComplete={() => { setEnrolling(false); checkUserAuth(); }} />
        )}
      </div>

      {enabled && <RegenerateCodes />}
      {enabled && <DisableMfa />}
    </div>
  );
}
