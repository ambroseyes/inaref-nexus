import React from "react";
import { Link } from "react-router-dom";
import { Download, GraduationCap } from "lucide-react";
import { STAGE } from "@/data/stagePerfectionnement";
import { FORMATION_PARTNERS } from "@/data/formationPartners";
import { MINEFOP } from "@/data/minefopFormation";
import AccessibleTabs from "@/components/ui/AccessibleTabs";

const CATALOGUE_URL = "/formation/catalogue-formations-2026.pdf";

function MinefopPanel() {
  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border border-border/50 p-8">
        <h3 className="font-heading text-xl font-semibold text-synapse-deep">Centre de formation professionnelle (MINEFOP)</h3>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-synapse-spark/10 px-4 py-2 text-synapse-deep font-body font-semibold">
          <GraduationCap className="w-5 h-5 text-synapse-spark" aria-hidden="true" /> Date de rentrée : {MINEFOP.rentree}
        </p>
        <p className="mt-6 text-synapse-slate font-body text-sm leading-relaxed">{MINEFOP.intro}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <section className="bg-white rounded-2xl border border-border/50 p-8" aria-labelledby="minefop-categories">
          <h4 id="minefop-categories" className="font-heading text-lg font-semibold text-synapse-deep">Nos catégories de formations</h4>
          <BulletList items={MINEFOP.categories} />
        </section>
        <section className="bg-white rounded-2xl border border-border/50 p-8" aria-labelledby="minefop-strengths">
          <h4 id="minefop-strengths" className="font-heading text-lg font-semibold text-synapse-deep">Les atouts de la formation</h4>
          <BulletList items={MINEFOP.strengths} />
        </section>
      </div>

      <section className="bg-white rounded-2xl border border-border/50 p-8" aria-labelledby="minefop-info">
        <h4 id="minefop-info" className="font-heading text-lg font-semibold text-synapse-deep">Informations générales</h4>
        <dl className="mt-4 grid sm:grid-cols-[12rem_1fr] gap-x-6 gap-y-3 text-sm font-body">
          {MINEFOP.generalInfo.map(({ label, value }) => (
            <React.Fragment key={label}>
              <dt className="font-semibold text-synapse-deep">{label}</dt>
              <dd className="text-synapse-slate">{value}</dd>
            </React.Fragment>
          ))}
        </dl>
      </section>

      <section aria-labelledby="minefop-courses">
        <h4 id="minefop-courses" className="font-heading text-lg font-semibold text-synapse-deep mb-4">Formations à la une</h4>
        <ul className="grid md:grid-cols-3 gap-6">
          {MINEFOP.featuredCourses.map((course) => (
            <li key={course.title} className="bg-white rounded-2xl border border-border/50 p-6 flex flex-col">
              <h5 className="font-heading font-semibold text-synapse-deep">{course.title}</h5>
              <p className="mt-2 flex-1 text-synapse-slate font-body text-sm leading-relaxed">{course.description}</p>
              <p className="mt-4 font-body font-semibold text-synapse-deep">{course.price}</p>
            </li>
          ))}
        </ul>
        <Link to="/rendez-vous" className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-synapse-deep text-white rounded-full text-sm font-body font-semibold hover:bg-synapse-deep/90">
          S'inscrire à une formation
        </Link>
      </section>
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

/** Rubrique « Formation » : trois onglets (cahier des modifications §5). */
export default function FormationTabs() {
  return <AccessibleTabs tabs={TABS} ariaLabel="Rubrique Formation" />;
}
