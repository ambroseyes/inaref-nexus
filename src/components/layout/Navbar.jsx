import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Mail, ChevronDown, Calendar, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import GlobalSearchBar from "@/components/search/GlobalSearchBar";

const LOGO = "https://centre.inaref.com/wp-content/uploads/2022/12/sans-fond.png";

const servicesMenu = [
  { label: "Médecine Générale", items: ["Consultations externes", "Soins infirmiers", "Soins ambulatoires"] },
  { label: "Neurologie Adulte", items: ["Consultation", "Neuromodulation", "Échographie vasculaire", "Neurophysiologie", "Diététique & neuronutrition"] },
  { label: "Neurologie Pédiatrique", items: ["Consultation pédiatrique", "Unité d'EEG"] },
  { label: "Rééducation Adulte & Gériatrie", items: ["Kinésithérapie adulte", "Massothérapie", "Ergothérapie", "Mémoire & cognition"] },
  { label: "Rééducation Pédiatrique", items: ["Kinésithérapie pédiatrique", "Psychomotricité", "Orthophonie"] },
  { label: "Rééducation Ostéoarticulaire", items: ["Kinésithérapie adulte", "Mécanothérapie"] },
];

const mainNav = [
  { label: "Accueil", path: "/" },
  { label: "L'Institution", path: "/a-propos" },
  { label: "Services", path: "/services", hasDropdown: true, dropdownKey: "services", items: servicesMenu },
  { label: "Médecins", path: "/medecins" },
  { label: "Formation", path: "/centre-de-formation" },
  { label: "Actualités", path: "/actualites" },
  {
    label: "Ressources",
    hasDropdown: true,
    dropdownKey: "resources",
    items: [
      { label: "Centre de connaissances", path: "/centre-de-connaissances" },
      { label: "Parcours patient", path: "/parcours-patient" },
      { label: "Ressources patients", path: "/patient-resources" },
      { label: "Recherche & Publications", path: "/research" },
      { label: "Témoignages", path: "/testimonials" },
      { label: "Galerie", path: "/gallery" },
      { label: "FAQ", path: "/faq" },
      { label: "Carrières", path: "/careers" },
    ],
  },
  { label: "Contact", path: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const dropdownRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [location]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setSearchOpen(false); };
    if (searchOpen) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  const handleDropdownEnter = (key) => {
    clearTimeout(timerRef.current);
    setOpenDropdown(key);
  };
  const handleDropdownLeave = () => {
    timerRef.current = setTimeout(() => setOpenDropdown(null), 200);
  };

  const isActive = (path) => path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <>
      {/* Top bar */}
      <div className="hidden lg:block bg-synapse-deep text-white/70 text-xs py-2">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between font-body">
          <div className="flex items-center gap-6">
            <a href="tel:+237657751413" className="flex items-center gap-1.5 hover:text-[#00D1FF] transition-colors">
              <Phone className="w-3 h-3" /> (+237) 657 751 413 / 651 681 474
            </a>
            <a href="mailto:admissions@inaref.com" className="flex items-center gap-1.5 hover:text-[#00D1FF] transition-colors">
              <Mail className="w-3 h-3" /> admissions@inaref.com
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span>Lun-Ven : 8h-17h | Sam : 8h-13h</span>
            <span className="text-white/30">|</span>
            <span>Odza, Yaoundé, Cameroun</span>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/95 backdrop-blur-xl shadow-md" : "bg-white"}`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center">
              <img src={LOGO} alt="INAREF" className="h-10 lg:h-12 w-auto object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {mainNav.map((item) =>
                item.hasDropdown ? (
                  <div key={item.dropdownKey} onMouseEnter={() => handleDropdownEnter(item.dropdownKey)} onMouseLeave={handleDropdownLeave} className="relative">
                    <button className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium font-body transition-colors ${(item.path ? isActive(item.path) : item.items.some((i) => isActive(i.path))) ? "text-synapse-deep bg-synapse-linen" : "text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen"}`}>
                      {item.label} <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDropdown === item.dropdownKey ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence>
                      {openDropdown === item.dropdownKey && (
                        item.dropdownKey === "services" ? (
                          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.15 }}
                            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[680px] bg-white rounded-2xl shadow-2xl border border-border/50 p-6 grid grid-cols-3 gap-4">
                            {servicesMenu.map((dept) => (
                              <div key={dept.label}>
                                <Link to="/services" className="text-synapse-deep font-semibold text-xs uppercase tracking-wide font-body hover:text-[#00D1FF] transition-colors block mb-2">{dept.label}</Link>
                                {dept.items.map((s) => (
                                  <Link key={s} to="/services" className="block text-synapse-slate text-xs py-0.5 hover:text-[#00D1FF] transition-colors font-body">— {s}</Link>
                                ))}
                              </div>
                            ))}
                            <div className="col-span-3 pt-4 border-t border-border/50 flex items-center justify-between">
                              <Link to="/services" className="text-synapse-deep font-semibold text-sm font-body hover:text-[#00D1FF] transition-colors">Voir tous les services →</Link>
                              <Link to="/rendez-vous"><Button size="sm" className="bg-synapse-deep text-white rounded-full font-body text-xs">Prendre rendez-vous</Button></Link>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.15 }}
                            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-border/50 p-2">
                            {item.items.map((sub) => (
                              <Link key={sub.path} to={sub.path} className={`block px-4 py-2.5 rounded-xl text-sm font-body transition-colors ${isActive(sub.path) ? "text-synapse-deep bg-synapse-linen" : "text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen"}`}>
                                {sub.label}
                              </Link>
                            ))}
                          </motion.div>
                        )
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link key={item.path} to={item.path} className={`px-3 py-2 rounded-lg text-sm font-medium font-body transition-colors ${isActive(item.path) ? "text-synapse-deep bg-synapse-linen" : "text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen"}`}>
                    {item.label}
                  </Link>
                )
              )}
            </nav>

            {/* CTA + mobile toggle */}
            <div className="flex items-center gap-3">
              <button onClick={() => setSearchOpen(true)} aria-label="Rechercher" className="hidden lg:flex w-9 h-9 items-center justify-center rounded-xl text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen transition-colors">
                <Search className="w-4 h-4" />
              </button>
              <Link to="/rendez-vous" className="hidden lg:block">
                <Button size="sm" className="bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-full px-5 font-body text-sm">
                  <Calendar className="w-4 h-4 mr-1.5" /> Rendez-vous
                </Button>
              </Link>
              <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-synapse-linen transition-colors text-synapse-deep">
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Search overlay */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[200] bg-synapse-deep/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
              onClick={(e) => { if (e.target === e.currentTarget) setSearchOpen(false); }}>
              <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}
                className="w-full max-w-2xl">
                <GlobalSearchBar onClose={() => setSearchOpen(false)} />
                <p className="text-center text-white/50 text-xs font-body mt-3">Appuyez sur Échap pour fermer</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
              className="lg:hidden overflow-hidden bg-white border-t border-border/50">
              <div className="px-6 py-4 flex flex-col gap-1">
                {mainNav.map((item) =>
                  item.hasDropdown ? (
                    <div key={item.dropdownKey} className="py-1">
                      <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-synapse-slate/60 font-body">{item.label}</p>
                      {item.items.map((sub) => (
                        <Link key={sub.path} to={sub.path} className={`block px-4 py-3 rounded-xl text-sm font-medium font-body transition-colors ${isActive(sub.path) ? "bg-synapse-linen text-synapse-deep" : "text-synapse-slate hover:bg-synapse-linen"}`}>
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <Link key={item.path} to={item.path} className={`px-4 py-3 rounded-xl text-sm font-medium font-body transition-colors ${isActive(item.path) ? "bg-synapse-linen text-synapse-deep" : "text-synapse-slate hover:bg-synapse-linen"}`}>
                      {item.label}
                    </Link>
                  )
                )}
                <div className="pt-3 border-t border-border/50 mt-2 space-y-2">
                  <a href="tel:+237657751413" className="flex items-center gap-2 px-4 py-2 text-sm text-synapse-slate font-body">
                    <Phone className="w-4 h-4 text-[#00D1FF]" /> (+237) 657 751 413
                  </a>
                  <Link to="/rendez-vous">
                    <Button className="w-full bg-synapse-deep text-white rounded-xl font-body">Prendre rendez-vous</Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}