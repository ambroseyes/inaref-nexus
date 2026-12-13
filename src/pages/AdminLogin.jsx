import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Mail, Loader2, ShieldAlert } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";
import * as authApi from "@/lib/authApi";

export default function AdminLogin() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const passwordReset = useLocation().state?.passwordReset === true;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authApi.login(email, password);
      window.location.href = "/admin";
    } catch (err) {
      setError(err.message || t("admin.login.error"));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-synapse-linen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-synapse-deep flex items-center justify-center mx-auto mb-4"><ShieldAlert className="w-7 h-7 text-synapse-spark" /></div>
          <h1 className="font-heading text-2xl font-bold text-synapse-deep">{t("admin.login.title")}</h1>
          <p className="text-synapse-slate text-sm font-body mt-1">{t("admin.login.subtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-xs space-y-5">
          {passwordReset && !error && <div role="status" className="p-3 rounded-xl bg-green-50 border border-green-100 text-green-700 text-sm font-body">{t("admin.login.resetSuccess")}</div>}
          {error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-body">{error}</div>}
          <div>
            <Label className="font-body text-sm font-medium text-synapse-deep">{t("admin.login.email")}</Label>
            <div className="relative mt-1.5">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@inaref.com" className="pl-10 h-12 rounded-xl" />
            </div>
          </div>
          <div>
            <Label className="font-body text-sm font-medium text-synapse-deep">{t("admin.login.password")}</Label>
            <div className="relative mt-1.5">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pl-10 h-12 rounded-xl" />
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full h-12 bg-synapse-deep hover:bg-synapse-deep/90 rounded-xl font-body">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("admin.login.submitting")}</> : t("admin.login.submit")}
          </Button>
          <p className="text-center text-sm font-body">
            <Link to="/forgot-password" className="text-synapse-slate hover:text-synapse-deep underline">{t("admin.login.forgot")}</Link>
          </p>
        </form>

        <p className="text-center text-xs text-synapse-slate/50 mt-6 font-body">{t("admin.login.note")}</p>
      </div>
    </div>
  );
}