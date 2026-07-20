import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { User, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

export default function FeaturedDoctors() {
  const { t } = useI18n();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Doctor.filter({ is_featured: true }, "order", 4).then((data) => {
      if (data.length === 0) {
        base44.entities.Doctor.list("order", 4).then((d) => { setDoctors(d); setLoading(false); });
      } else {
        setDoctors(data); setLoading(false);
      }
    });
  }, []);

  if (loading || doctors.length === 0) return null;

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14">
          <div>
            <span className="text-[#00D1FF] text-sm font-semibold uppercase tracking-wider font-body">{t("home.doctors.eyebrow")}</span>
            <h2 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep mt-3">{t("home.doctors.title")}</h2>
            <p className="text-synapse-slate text-lg mt-4 max-w-xl font-body">{t("home.doctors.desc")}</p>
          </div>
          <Link to="/medecins" className="inline-flex items-center gap-2 text-synapse-deep font-semibold hover:text-[#00D1FF] transition-colors font-body shrink-0">
            {t("home.doctors.seeAll")} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {doctors.map((doc, i) => (
            <motion.div key={doc.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link to="/medecins" className="group block bg-synapse-linen rounded-2xl overflow-hidden hover:shadow-xl transition-all">
                <div className="aspect-[3/4] bg-synapse-linen/50 flex items-center justify-center overflow-hidden">
                  {doc.photo_url ? (
                    <img src={doc.photo_url} alt={doc.full_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <User className="w-20 h-20 text-synapse-slate/20" />
                  )}
                </div>
                <div className="p-5">
                  <p className="text-[#00D1FF] text-xs font-semibold font-body uppercase tracking-wide">{doc.specialty}</p>
                  <h3 className="font-heading font-semibold text-synapse-deep mt-1 text-base">{doc.title ? `${doc.title} ` : ""}{doc.full_name}</h3>
                  {doc.department && <p className="text-synapse-slate text-xs mt-0.5 font-body">{doc.department}</p>}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}