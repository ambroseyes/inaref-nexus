import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Star, MessageSquare, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";

function StarRating({ value, onChange, readOnly = false }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-5 h-5 transition-colors ${
            star <= (readOnly ? value : (hovered || value))
              ? "fill-amber-400 text-amber-400"
              : "text-gray-300"
          } ${!readOnly ? "cursor-pointer" : ""}`}
          onClick={() => !readOnly && onChange && onChange(star)}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
        />
      ))}
    </div>
  );
}

export default function PatientReviews({ serviceId }) {
  const [reviews, setReviews] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ patient_name: "", rating: 0, comment: "" });
  const { toast } = useToast();

  useEffect(() => {
    if (!serviceId) return;
    base44.entities.PatientReview.filter({ service_id: serviceId, is_approved: true }, "-created_date", 10)
      .then((r) => setReviews(r || []))
      .catch(() => {});
  }, [serviceId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient_name || form.rating === 0 || !form.comment) {
      toast({ title: "Champs manquants", description: "Merci de remplir tous les champs et de donner une note.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    await base44.entities.PatientReview.create({
      ...form,
      service_id: serviceId,
      is_approved: false,
      date: new Date().toISOString().split("T")[0],
    });
    toast({ title: "Merci pour votre avis !", description: "Votre témoignage sera affiché après validation par notre équipe." });
    setForm({ patient_name: "", rating: 0, comment: "" });
    setShowForm(false);
    setSubmitting(false);
  };

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <section className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-[#00D1FF]" />
          <h2 className="font-heading text-2xl font-bold text-synapse-deep">Avis patients</h2>
          {avgRating && (
            <div className="flex items-center gap-1.5 bg-synapse-linen rounded-full px-3 py-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold text-synapse-deep font-body">{avgRating}</span>
              <span className="text-xs text-synapse-slate font-body">({reviews.length} avis)</span>
            </div>
          )}
        </div>
        <Button onClick={() => setShowForm(!showForm)} variant="outline" size="sm" className="rounded-full font-body border-synapse-deep/20 text-synapse-deep hover:bg-synapse-linen">
          {showForm ? "Annuler" : "Laisser un avis"}
        </Button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-synapse-linen rounded-2xl p-6 mb-8 space-y-4"
        >
          <h3 className="font-heading font-semibold text-synapse-deep">Partagez votre expérience</h3>
          <div>
            <label className="text-sm text-synapse-slate font-body mb-1 block">Votre nom *</label>
            <Input
              value={form.patient_name}
              onChange={(e) => setForm((f) => ({ ...f, patient_name: e.target.value }))}
              placeholder="Prénom ou initiales"
              className="font-body"
            />
          </div>
          <div>
            <label className="text-sm text-synapse-slate font-body mb-2 block">Note *</label>
            <StarRating value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} />
          </div>
          <div>
            <label className="text-sm text-synapse-slate font-body mb-1 block">Votre avis *</label>
            <Textarea
              value={form.comment}
              onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
              placeholder="Décrivez votre expérience avec ce service..."
              rows={4}
              className="font-body resize-none"
            />
          </div>
          <p className="text-xs text-synapse-slate/60 font-body">Votre avis sera publié après validation par notre équipe médicale.</p>
          <Button type="submit" disabled={submitting} className="bg-synapse-deep text-white rounded-xl font-body">
            <Send className="w-4 h-4 mr-2" /> {submitting ? "Envoi..." : "Soumettre l'avis"}
          </Button>
        </motion.form>
      )}

      {reviews.length === 0 ? (
        <div className="text-center py-10 bg-synapse-linen rounded-2xl">
          <Star className="w-10 h-10 text-synapse-slate/20 mx-auto mb-3" />
          <p className="text-synapse-slate font-body text-sm">Aucun avis pour ce service pour le moment.</p>
          <p className="text-synapse-slate/60 font-body text-xs mt-1">Soyez le premier à partager votre expérience.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {reviews.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
              className="bg-white border border-border/50 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-synapse-linen flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-synapse-slate/50" />
                  </div>
                  <div>
                    <p className="font-semibold text-synapse-deep text-sm font-body">{r.patient_name}</p>
                    {r.date && <p className="text-xs text-synapse-slate/50 font-body">{new Date(r.date).toLocaleDateString("fr-FR", { year: "numeric", month: "long" })}</p>}
                  </div>
                </div>
                <StarRating value={r.rating} readOnly />
              </div>
              <p className="mt-3 text-synapse-slate text-sm font-body leading-relaxed">{r.comment}</p>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}