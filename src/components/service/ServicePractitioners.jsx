import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getTherapistsForService } from "@/lib/supabaseApi";
import { Calendar, User, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Displays practitioners associated with a service via therapist_services.
 * - status='confirme'   → shown normally
 * - status='a_confirmer' → shown with a discreet badge
 * - Accepts optional `serviceTitle` to pre-fill the RDV link
 */
export default function ServicePractitioners({ serviceId, serviceTitle = "" }) {
  const [practitioners, setPractitioners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!serviceId) { setLoading(false); return; }
    getTherapistsForService(serviceId)
      .then((data) => setPractitioners(data || []))
      .catch(() => setPractitioners([]))
      .finally(() => setLoading(false));
  }, [serviceId]);

  if (loading) return (
    <div className="py-6 flex justify-center">
      <div className="w-6 h-6 border-2 border-synapse-linen border-t-synapse-deep rounded-full animate-spin" />
    </div>
  );

  if (!practitioners.length) return null;

  const confirmed = practitioners.filter((p) => p.assignment_status === "confirme");
  const toConfirm = practitioners.filter((p) => p.assignment_status === "a_confirmer");
  const ordered = [...confirmed, ...toConfirm];

  const rdvParams = (therapistId, therapistName) => {
    const params = new URLSearchParams();
    if (serviceTitle) params.set("service", serviceTitle);
    if (therapistId) params.set("therapist_id", therapistId);
    if (therapistName) params.set("therapist_name", therapistName);
    return params.toString() ? `?${params.toString()}` : "";
  };

  return (
    <div className="mt-12">
      <h2 className="font-heading text-2xl font-bold text-synapse-deep mb-6">
        Nos praticiens pour ce service
      </h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {ordered.map((p) => {
          const name = p.full_name || p.name || "";
          const displayName = `${p.title ? p.title + " " : ""}${name}`;
          const isToConfirm = p.assignment_status === "a_confirmer";

          return (
            <div
              key={p.id}
              className={`flex items-start gap-4 p-4 rounded-2xl border transition-all ${
                isToConfirm
                  ? "border-amber-100 bg-amber-50/40"
                  : "border-border/50 bg-white hover:shadow-md"
              }`}
            >
              {/* Photo */}
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-synapse-linen shrink-0 flex items-center justify-center">
                {p.photo_url ? (
                  <img src={p.photo_url} alt={displayName} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <User className="w-7 h-7 text-synapse-slate/30" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <Link
                    to={`/medecins/${p.id}`}
                    className="font-heading font-semibold text-synapse-deep hover:text-[#00D1FF] transition-colors text-sm leading-tight"
                  >
                    {displayName}
                  </Link>
                  {isToConfirm && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full shrink-0 font-body">
                      <AlertCircle className="w-2.5 h-2.5" /> à confirmer
                    </span>
                  )}
                </div>
                {p.specialty && (
                  <p className="text-xs text-synapse-slate font-body mt-0.5 truncate">{p.specialty}</p>
                )}
                {p.is_primary && (
                  <span className="inline-block text-[10px] font-medium text-[#00D1FF] font-body mt-1">
                    Chef de service
                  </span>
                )}
                <Link
                  to={`/rendez-vous${rdvParams(p.id, name)}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-synapse-deep bg-synapse-linen hover:bg-[#00D1FF]/10 hover:text-[#00D1FF] transition-colors rounded-lg px-3 py-1.5 font-body"
                >
                  <Calendar className="w-3.5 h-3.5" /> Prendre RDV
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}