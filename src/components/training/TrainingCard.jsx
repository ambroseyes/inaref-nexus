import React from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, User, Clock, ArrowRight, GraduationCap } from "lucide-react";
import moment from "moment";

const catColors = {
  "Formation certifiante": "bg-[#00D1FF]/15 text-[#00D1FF]",
  "Séminaire": "bg-indigo-100 text-indigo-700",
  "Webinaire": "bg-violet-100 text-violet-700",
  "Atelier": "bg-amber-100 text-amber-700",
  "Module e-learning": "bg-emerald-100 text-emerald-700",
};

export default function TrainingCard({ training }) {
  const regUrl = training.registration_url || "/rendez-vous";
  const isExternal = (training.registration_url || "").startsWith("http");
  const dateLabel = training.start_date
    ? `${moment(training.start_date).format("DD MMM YYYY")}${training.end_date ? ` → ${moment(training.end_date).format("DD MMM YYYY")}` : ""}`
    : null;

  return (
    <div className="bg-white rounded-2xl border border-border/50 shadow-sm overflow-hidden flex flex-col hover:shadow-lg transition-all h-full">
      <div className="relative aspect-video">
        {training.image_url ? (
          <img src={training.image_url} alt={training.title} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-synapse-deep to-[#0A2240]/80">
            <GraduationCap className="w-12 h-12 text-[#00D1FF]/50" />
          </div>
        )}
        <span className={`absolute top-3 left-3 text-xs px-2.5 py-1 rounded-full font-body font-medium ${catColors[training.category] || "bg-synapse-linen text-synapse-slate"}`}>
          {training.category}
        </span>
        {training.format && (
          <span className="absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full font-body bg-white/90 text-synapse-deep font-medium">{training.format}</span>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-heading text-lg font-semibold text-synapse-deep leading-tight">{training.title}</h3>
        {training.description && (
          <p className="text-synapse-slate text-sm mt-2 leading-relaxed font-body line-clamp-3">{training.description}</p>
        )}

        <div className="mt-4 space-y-1.5 text-xs text-synapse-slate font-body">
          {training.instructor && (
            <div className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-[#00D1FF] shrink-0" /> <span className="truncate">{training.instructor}</span></div>
          )}
          {dateLabel && (
            <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#00D1FF] shrink-0" /> {dateLabel}</div>
          )}
          {training.location && (
            <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#00D1FF] shrink-0" /> <span className="truncate">{training.location}</span></div>
          )}
          {training.duration && (
            <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#00D1FF] shrink-0" /> {training.duration}</div>
          )}
        </div>

        {training.target_audience && (
          <p className="mt-3 text-xs text-synapse-slate/80 font-body bg-synapse-linen rounded-lg px-3 py-2">
            <span className="font-semibold text-synapse-deep">Public : </span>{training.target_audience}
          </p>
        )}

        <div className="mt-auto pt-4 border-t border-border/40 flex items-center justify-between gap-2">
          <span className="text-synapse-deep font-heading font-semibold text-sm">{training.price || "Sur demande"}</span>
          {isExternal ? (
            <a href={regUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2 bg-synapse-deep text-white rounded-full text-sm font-body font-semibold hover:bg-synapse-deep/90 transition-colors">
              S'inscrire <ArrowRight className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link to={regUrl} className="inline-flex items-center gap-1.5 px-4 py-2 bg-synapse-deep text-white rounded-full text-sm font-body font-semibold hover:bg-synapse-deep/90 transition-colors">
              S'inscrire <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}