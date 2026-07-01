import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ChevronDown, Stethoscope } from "lucide-react";

const DEPARTMENTS = [
  "Médecine Générale",
  "Neurologie Adulte",
  "Neurologie Pédiatrique",
  "Rééducation Adulte et Médecine Gériatrique",
  "Rééducation Pédiatrique",
  "Rééducation Ostéoarticulaire",
  "Services Médico-Techniques",
];

const DEPT_SHORT = {
  "Médecine Générale": "Méd. Générale",
  "Neurologie Adulte": "Neuro. Adulte",
  "Neurologie Pédiatrique": "Neuro. Pédia.",
  "Rééducation Adulte et Médecine Gériatrique": "Rééd. Adulte",
  "Rééducation Pédiatrique": "Rééd. Pédia.",
  "Rééducation Ostéoarticulaire": "Rééd. Ostéo.",
  "Services Médico-Techniques": "Médico-Tech.",
};

export default function SpecialtyNavBar() {
  const [open, setOpen] = useState(null);
  const [servicesByDept, setServicesByDept] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    base44.entities.MedicalService.list("order", 100).then((all) => {
      const map = {};
      (all || []).forEach((s) => {
        if (!map[s.department]) map[s.department] = [];
        map[s.department].push(s);
      });
      setServicesByDept(map);
    }).catch(() => {});
  }, []);

  return (
    <nav className="bg-synapse-deep border-b border-white/10 hidden lg:block">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-0.5 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1.5 text-[#00D1FF] pr-4 border-r border-white/10 mr-2 shrink-0">
            <Stethoscope className="w-4 h-4" />
            <span className="text-xs font-semibold font-body uppercase tracking-wider whitespace-nowrap">Spécialités</span>
          </div>
          {DEPARTMENTS.map((dept) => {
            const services = servicesByDept[dept] || [];
            return (
              <div
                key={dept}
                className="relative"
                onMouseEnter={() => setOpen(dept)}
                onMouseLeave={() => setOpen(null)}
              >
                <button
                  className={`flex items-center gap-1 px-3 py-3.5 text-xs font-semibold font-body whitespace-nowrap transition-colors ${
                    open === dept ? "text-[#00D1FF]" : "text-white/70 hover:text-white"
                  }`}
                >
                  {DEPT_SHORT[dept] || dept}
                  {services.length > 0 && <ChevronDown className={`w-3 h-3 transition-transform ${open === dept ? "rotate-180" : ""}`} />}
                </button>

                {open === dept && services.length > 0 && (
                  <div className="absolute top-full left-0 z-50 bg-white rounded-xl shadow-xl border border-border/30 min-w-56 py-2">
                    <p className="px-4 py-1.5 text-[10px] uppercase tracking-widest text-synapse-slate/50 font-body font-semibold border-b border-border/20 mb-1">
                      {dept}
                    </p>
                    {services.map((s) => (
                      <Link
                        key={s.id}
                        to={`/services/${s.id}`}
                        className="block px-4 py-2 text-sm text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen font-body transition-colors"
                      >
                        {s.title}
                      </Link>
                    ))}
                    <div className="border-t border-border/20 mt-1 pt-1">
                      <Link
                        to={`/actualites?dept=${encodeURIComponent(dept)}`}
                        className="block px-4 py-2 text-xs text-[#00D1FF] hover:bg-synapse-linen font-body transition-colors"
                      >
                        Articles sur {DEPT_SHORT[dept] || dept} →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}