import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy, Download } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

const FILE_NAME = "inaref-codes-de-recuperation.txt";

/** Codes de récupération (affichés une seule fois) avec copie et téléchargement. */
export default function RecoveryCodesList({ codes }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const text = codes.join("\n");

  const copy = async () => {
    setError("");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setError(t("mfa.errors.generic"));
    }
  };

  const download = () => {
    setError("");
    let url;
    try {
      url = URL.createObjectURL(new Blob([`${text}\n`], { type: "text/plain" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = FILE_NAME;
      link.click();
    } catch {
      setError(t("mfa.errors.generic")); // navigateur sans téléchargement : la copie reste possible
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  };

  return (
    <div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl bg-gray-50 border border-gray-200 p-4">
        {codes.map((code) => <li key={code}><code className="font-mono text-sm text-synapse-deep">{code}</code></li>)}
      </ul>
      <div className="flex gap-2 mt-3">
        <Button type="button" variant="outline" onClick={copy} className="rounded-xl font-body">
          {copied ? <Check className="w-4 h-4 mr-2" aria-hidden="true" /> : <Copy className="w-4 h-4 mr-2" aria-hidden="true" />}
          {copied ? t("mfa.enroll.copied") : t("mfa.enroll.copy")}
        </Button>
        <Button type="button" variant="outline" onClick={download} className="rounded-xl font-body">
          <Download className="w-4 h-4 mr-2" aria-hidden="true" /> {t("mfa.enroll.download")}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-red-600 mt-2 font-body">{error}</p>}
    </div>
  );
}
