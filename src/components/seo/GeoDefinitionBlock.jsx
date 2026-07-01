import React from "react";
import { Info } from "lucide-react";

/**
 * Renders a short clinical definition block for a service category.
 * Used for GEO (Generative Engine Optimization) — general clinical knowledge only.
 * All content marked for validation by the INAREF medical team.
 */

const definitions = {
  "Neurologie Adulte": "La neurologie adulte est la branche médicale dédiée au diagnostic et au traitement des maladies du système nerveux chez l'adulte, incluant les AVC, la maladie de Parkinson, la sclérose en plaques et les épilepsies. La prise en charge est pluridisciplinaire, associant médecins neurologues, rééducateurs et soignants paramédicaux. Une intervention précoce améliore significativement les perspectives de récupération fonctionnelle.",
  "Neurologie Pédiatrique": "La neurologie pédiatrique s'intéresse aux troubles du développement neurologique et aux maladies du système nerveux chez l'enfant, comme les paralysies cérébrales, les épilepsies pédiatriques ou les troubles du spectre de l'autisme. L'approche thérapeutique intègre la rééducation multidisciplinaire, le soutien familial et la collaboration avec des équipes spécialisées. Un dépistage précoce est essentiel pour optimiser le développement de l'enfant.",
  "Rééducation Adulte et Médecine Gériatrique": "La rééducation fonctionnelle adulte vise à restaurer les capacités motrices, cognitives et fonctionnelles après une maladie, un accident ou une chirurgie. Chez le sujet âgé, la médecine gériatrique y associe une approche globale tenant compte des comorbidités et du maintien de l'autonomie. Les programmes de rééducation personnalisés combinent kinésithérapie, ergothérapie et orthophonie selon les besoins du patient.",
  "Rééducation Pédiatrique": "La rééducation pédiatrique accompagne les enfants présentant des retards moteurs, des paralysies cérébrales, des dyspraxies ou des troubles de la communication. Elle repose sur des techniques adaptées à chaque stade de développement, incluant la psychomotricité, la kinésithérapie et l'orthophonie. L'implication active des parents est un facteur clé de succès dans les programmes de rééducation pédiatrique.",
  "Rééducation Ostéoarticulaire": "La rééducation ostéoarticulaire prend en charge les pathologies de l'appareil locomoteur, notamment les traumatismes musculosquelettiques, les atteintes rhumatologiques et les suites opératoires orthopédiques. Elle vise à rétablir la mobilité articulaire, la force musculaire et la coordination gestuelle. Les techniques utilisées incluent la kinésithérapie manuelle, la physiothérapie et les exercices thérapeutiques progressifs.",
  "Services Médico-Techniques": "Les services médico-techniques regroupent les examens complémentaires et bilans diagnostiques permettant d'orienter les décisions thérapeutiques : électroencéphalogramme (EEG), électromyogramme (EMG), bilans neuropsychologiques et explorations fonctionnelles. Ces examens sont réalisés par des techniciens et médecins spécialisés et constituent le socle d'un diagnostic précis. Leur interprétation en équipe pluridisciplinaire garantit une prise en charge adaptée.",
  "Médecine Générale": "La médecine générale est le point d'entrée du parcours de soins, assurant l'évaluation globale de la santé du patient, le dépistage des pathologies et la coordination avec les spécialistes. Elle joue un rôle central dans le suivi des maladies chroniques et la prévention. Dans le contexte d'un centre spécialisé, le médecin généraliste facilite l'orientation vers les unités spécialisées adaptées.",
};

export default function GeoDefinitionBlock({ department }) {
  const text = definitions[department];
  if (!text) return null;

  return (
    <aside
      aria-label={`Définition clinique — ${department}`}
      className="my-6 p-5 bg-blue-50 border border-blue-100 rounded-2xl"
    >
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-blue-900 font-body leading-relaxed">{text}</p>
          <span className="inline-block mt-2 text-xs text-blue-600 font-body italic">
            [À valider par l'équipe médicale INAREF]
          </span>
        </div>
      </div>
    </aside>
  );
}