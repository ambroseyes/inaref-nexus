import React from "react";
import { FileClock } from "lucide-react";
import AccessibleTabs from "@/components/ui/AccessibleTabs";
import { useI18n } from "@/i18n/I18nContext";

/** Document pas encore transmis : on le dit clairement plutôt que d'inventer du contenu. */
function PendingDocument({ title }) {
  const { t } = useI18n();
  return (
    <div className="bg-white rounded-2xl border border-border/50 p-8">
      <h3 className="font-heading text-xl font-semibold text-synapse-deep">{title}</h3>
      <p className="mt-4 flex items-start gap-3 text-synapse-slate font-body text-sm leading-relaxed">
        <FileClock className="w-5 h-5 shrink-0 text-synapse-spark" aria-hidden="true" />
        {t("researchInnovation.pending")}
      </p>
    </div>
  );
}

function OverviewPanel() {
  const { t } = useI18n();
  return <PendingDocument title={t("researchInnovation.tabs.overview")} />;
}

function OrgChartPanel() {
  const { t } = useI18n();
  return <PendingDocument title={t("researchInnovation.tabs.orgChart")} />;
}

function AxesPanel() {
  const { t } = useI18n();
  const axes = t("research.axes");
  const trials = t("research.trials");
  return (
    <div className="space-y-10">
      <section aria-labelledby="axes-title">
        <h3 id="axes-title" className="font-heading text-xl font-semibold text-synapse-deep">{t("research.axesTitle")}</h3>
        <ul className="mt-5 grid md:grid-cols-2 gap-4">
          {axes.map((axis) => (
            <li key={axis.title} className="bg-white rounded-2xl border border-border/50 p-6">
              <h4 className="font-heading font-semibold text-synapse-deep">{axis.title}</h4>
              <p className="mt-2 text-synapse-slate font-body text-sm leading-relaxed">{axis.desc}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="trials-title">
        <h3 id="trials-title" className="font-heading text-xl font-semibold text-synapse-deep">{t("research.trialsTitle")}</h3>
        <ul className="mt-5 space-y-4">
          {trials.map((trial) => (
            <li key={trial.title} className="bg-white rounded-2xl border border-border/50 p-6">
              <span className="text-xs bg-synapse-spark/10 text-synapse-spark px-2 py-0.5 rounded-full font-body">{trial.phase}</span>
              <h4 className="mt-2 font-heading font-semibold text-synapse-deep">{trial.title}</h4>
              <p className="mt-1 text-synapse-slate font-body text-sm">{trial.desc}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Rubrique « Recherche et innovation » : trois onglets (cahier des modifications §6). */
export default function ResearchTabs() {
  const { t } = useI18n();
  const tabs = [
    { id: "overview", label: t("researchInnovation.tabs.overview"), Panel: OverviewPanel },
    { id: "orgchart", label: t("researchInnovation.tabs.orgChart"), Panel: OrgChartPanel },
    { id: "axes", label: t("researchInnovation.tabs.axes"), Panel: AxesPanel },
  ];
  return <AccessibleTabs tabs={tabs} ariaLabel={t("researchInnovation.title")} />;
}
