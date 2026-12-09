import React, { useRef, useState } from "react";
import { Download, GraduationCap } from "lucide-react";
import { STAGE } from "@/data/stagePerfectionnement";
import { FORMATION_PARTNERS } from "@/data/formationPartners";

const CATALOGUE_URL = "/formation/catalogue-formations-2026.pdf";
const RENTREE_DATE = "20 octobre 2026";

function MinefopPanel() {
  return (
    <div className="bg-white rounded-2xl border border-border/50 p-8">
      <h3 className="font-heading text-xl font-semibold text-synapse-deep">Centre de formation professionnelle (MINEFOP)</h3>
      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-synapse-spark/10 px-4 py-2 text-synapse-deep font-body font-semibold">
        <GraduationCap className="w-5 h-5 text-synapse-spark" aria-hidden="true" /> Date de rentrée : {RENTREE_DATE}
      </p>
      <p className="mt-6 text-synapse-slate font-body text-sm leading-relaxed">
        Le détail des filières, des conditions d'admission et des frais de formation sera publié ici à partir du contenu de l'ancienne page « Formation ».
      </p>
    </div>
  );
}

function ContinuingPanel() {
  return (
    <div className="grid lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 bg-white rounded-2xl border border-border/50 p-4">
        <object data={CATALOGUE_URL} type="application/pdf" className="w-full h-[70vh] rounded-xl" aria-label="Catalogue des formations 2026">
          <p className="p-6 text-synapse-slate font-body text-sm">Votre navigateur n'affiche pas les PDF intégrés.</p>
        </object>
        <a href={CATALOGUE_URL} download className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-synapse-deep text-white rounded-full text-sm font-body font-semibold hover:bg-synapse-deep/90 transition-colors">
          <Download className="w-4 h-4" aria-hidden="true" /> Télécharger le catalogue (PDF)
        </a>
      </div>
      <aside className="bg-white rounded-2xl border border-border/50 p-6" aria-labelledby="nos-partenaires">
        <h3 id="nos-partenaires" className="font-heading text-xl font-semibold text-synapse-deep">Nos partenaires</h3>
        <ul className="grid grid-cols-2 gap-4 mt-5">
          {FORMATION_PARTNERS.map((partner) => (
            <li key={partner.id} className="flex items-center justify-center rounded-xl border border-border/40 bg-white p-3 h-28">
              <img src={partner.logo} alt={partner.name} loading="lazy" className="max-h-full max-w-full object-contain" />
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function BulletList({ items }) {
  return <ul className="mt-3 list-disc pl-5 space-y-1.5 text-synapse-slate font-body text-sm leading-relaxed">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

function StagePanel() {
  const { department, labs } = STAGE.services;
  return (
    <div className="bg-white rounded-2xl border border-border/50 p-8 space-y-8">
      <div>
        <h3 className="font-heading text-xl font-semibold text-synapse-deep">Stage de perfectionnement en neuroréhabilitation</h3>
        <p className="mt-4 text-synapse-slate font-body text-sm leading-relaxed">{STAGE.intro}</p>
      </div>
      <div><h4 className="font-heading font-semibold text-synapse-deep">Objectifs</h4><BulletList items={STAGE.objectives} /></div>
      <div>
        <h4 className="font-heading font-semibold text-synapse-deep">Structure générale</h4>
        <p className="mt-2 text-synapse-slate font-body text-sm">{STAGE.structureIntro}</p>
        <ol className="mt-3 space-y-2">
          {STAGE.weeks.map((week) => (
            <li key={week.period} className="flex gap-3 text-sm font-body"><span className="w-32 shrink-0 font-semibold text-synapse-deep">{week.period}</span><span className="text-synapse-slate">{week.title}</span></li>
          ))}
        </ol>
      </div>
      <div className="grid md:grid-cols-2 gap-8">
        <div><h4 className="font-heading font-semibold text-synapse-deep">{department.title}</h4><BulletList items={department.items} /></div>
        <div><h4 className="font-heading font-semibold text-synapse-deep">{labs.title}</h4><BulletList items={labs.items} /></div>
      </div>
      <div><h4 className="font-heading font-semibold text-synapse-deep">Modalités et suppléments</h4><BulletList items={STAGE.terms} /></div>
    </div>
  );
}

const TABS = [
  { id: "minefop", label: "Centre de formation professionnelle (MINEFOP)", Panel: MinefopPanel },
  { id: "continue", label: "Formation continue", Panel: ContinuingPanel },
  { id: "stage", label: "Stage de perfectionnement", Panel: StagePanel },
];

/** Rubrique « Formation » : trois onglets (cahier des modifications §5), clavier : flèches, Début, Fin. */
export default function FormationTabs() {
  const [activeId, setActiveId] = useState(TABS[0].id);
  const tabRefs = useRef({});

  const focusTab = (index) => {
    const tab = TABS[(index + TABS.length) % TABS.length];
    setActiveId(tab.id);
    tabRefs.current[tab.id]?.focus();
  };

  const handleKeyDown = (event, index) => {
    const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: TABS.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    focusTab(moves[event.key]);
  };

  const active = TABS.find((tab) => tab.id === activeId);
  return (
    <div>
      <div role="tablist" aria-label="Rubrique Formation" className="flex flex-wrap gap-2 mb-8">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => { tabRefs.current[tab.id] = node; }}
            role="tab"
            id={`tab-${tab.id}`}
            type="button"
            aria-selected={tab.id === activeId}
            aria-controls={`panel-${tab.id}`}
            tabIndex={tab.id === activeId ? 0 : -1}
            onClick={() => setActiveId(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`px-5 py-2.5 rounded-full text-sm font-body font-medium transition-colors ${tab.id === activeId ? "bg-synapse-deep text-white" : "bg-white text-synapse-slate hover:bg-synapse-deep/10"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`} tabIndex={0}>
        <active.Panel />
      </div>
    </div>
  );
}
