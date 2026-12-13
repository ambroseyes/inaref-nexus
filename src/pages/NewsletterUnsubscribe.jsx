import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Mail, Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { useI18n } from "@/i18n/I18nContext";
import { unsubscribeNewsletter } from "@/lib/api";

const STATUS = { idle: "idle", loading: "loading", success: "success", invalid: "invalid", error: "error" };
const HTTP_BAD_REQUEST = 400;

export default function NewsletterUnsubscribe() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState(STATUS.idle);

  // Le GET n'a aucun effet : la désinscription n'a lieu qu'au clic (POST), jamais au chargement de la page.
  const handleConfirm = async () => {
    setStatus(STATUS.loading);
    try {
      await unsubscribeNewsletter(token);
      setStatus(STATUS.success);
    } catch (err) {
      setStatus(err?.status === HTTP_BAD_REQUEST ? STATUS.invalid : STATUS.error);
    }
  };

  const homeLink = <Link to="/" className="text-primary font-medium hover:underline">{t("newsletterUnsub.home")}</Link>;

  if (!token || status === STATUS.invalid) {
    return (
      <AuthLayout icon={AlertTriangle} title={t("newsletterUnsub.invalidTitle")} subtitle="" footer={homeLink}>
        <p className="text-sm text-foreground text-center">{t("newsletterUnsub.invalidBody")}</p>
        <p className="text-sm text-center mt-4">
          <Link to="/contact" className="text-primary font-medium hover:underline">{t("newsletterUnsub.contact")}</Link>
        </p>
      </AuthLayout>
    );
  }

  if (status === STATUS.success) {
    return (
      <AuthLayout icon={CheckCircle2} title={t("newsletterUnsub.successTitle")} subtitle="" footer={homeLink}>
        <p role="status" className="text-sm text-foreground text-center">{t("newsletterUnsub.successBody")}</p>
      </AuthLayout>
    );
  }

  const loading = status === STATUS.loading;

  return (
    <AuthLayout icon={Mail} title={t("newsletterUnsub.title")} subtitle={t("newsletterUnsub.subtitle")} footer={homeLink}>
      {status === STATUS.error && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          <p className="font-medium">{t("newsletterUnsub.errorTitle")}</p>
          <p>{t("newsletterUnsub.errorGeneric")}</p>
        </div>
      )}
      <p className="text-sm text-foreground text-center mb-6">{t("newsletterUnsub.body")}</p>
      <Button type="button" className="w-full h-12 font-medium" disabled={loading} onClick={handleConfirm}>
        {loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> {t("newsletterUnsub.loading")}</>) : status === STATUS.error ? t("newsletterUnsub.retry") : t("newsletterUnsub.confirm")}
      </Button>
    </AuthLayout>
  );
}
