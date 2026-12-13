import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Loader2, AlertTriangle } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { useI18n } from "@/i18n/I18nContext";
import * as authApi from "@/lib/authApi";

const HTTP_TOO_MANY_REQUESTS = 429;

export default function ResetPassword() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get("token");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [tokenRejected, setTokenRejected] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (newPassword.length < authApi.PASSWORD_MIN_LENGTH) return t("auth.reset.tooShort", { min: authApi.PASSWORD_MIN_LENGTH });
    if (newPassword.length > authApi.PASSWORD_MAX_LENGTH) return t("auth.reset.tooLong", { max: authApi.PASSWORD_MAX_LENGTH });
    if (newPassword !== confirmPassword) return t("auth.reset.mismatch");
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    const validationError = validate();
    setError(validationError);
    setTokenRejected(false);
    if (validationError) return;
    setLoading(true);
    try {
      await authApi.resetPassword(resetToken, newPassword);
      navigate("/admin/login", { replace: true, state: { passwordReset: true } });
    } catch (err) {
      // Saisie conservée : l'utilisateur peut corriger ou réessayer sans tout retaper.
      if (err.status === HTTP_TOO_MANY_REQUESTS) {
        setError(t("auth.reset.rateLimited"));
      } else if (err.errors?.token) {
        setTokenRejected(true);
        setError(t("auth.reset.invalidToken"));
      } else if (err.status === 400 && err.message) {
        setError(err.message);
      } else {
        setError(t("auth.reset.error"));
      }
      setLoading(false);
    }
  };

  if (!resetToken) {
    return (
      <AuthLayout
        icon={AlertTriangle}
        title={t("auth.reset.invalidTitle")}
        subtitle={t("auth.reset.invalidSubtitle")}
        footer={<Link to="/forgot-password" className="text-primary font-medium hover:underline">{t("auth.reset.requestNew")}</Link>}
      >
        <p className="text-sm text-foreground text-center">{t("auth.reset.invalidBody")}</p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={Lock}
      title={t("auth.reset.title")}
      subtitle={t("auth.reset.subtitle")}
      footer={tokenRejected ? <Link to="/forgot-password" className="text-primary font-medium hover:underline">{t("auth.reset.requestNew")}</Link> : null}
    >
      {error && <div role="alert" className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">{t("auth.reset.newPass")}</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="password" type="password" autoComplete="new-password" autoFocus placeholder="••••••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="pl-10 h-12" aria-describedby="password-hint" required />
          </div>
          <p id="password-hint" className="text-xs text-muted-foreground">{t("auth.reset.hint", { min: authApi.PASSWORD_MIN_LENGTH })}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">{t("auth.reset.confirm")}</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="confirm" type="password" autoComplete="new-password" placeholder="••••••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="pl-10 h-12" required />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("auth.reset.resetting")}</>) : error && !tokenRejected ? t("auth.reset.retry") : t("auth.reset.resetBtn")}
        </Button>
      </form>
    </AuthLayout>
  );
}
