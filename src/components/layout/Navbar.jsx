import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Mail, ChevronDown, Calendar, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import GlobalSearchBar from "@/components/search/GlobalSearchBar";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { useI18n } from "@/i18n/I18nContext";

const LOGO = "https://centre.inaref.com/wp-content/uploads/2022/12/sans-fond.png";

export default function Navbar() {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const location = useLocation();
  const dropdownRef = useRef(null);
  const timerRef = useRef(null);

  const servicesMenu = Object.values(t("nav.servicesMenu.depts"));

  const mainNav = [
    { label: t("nav.institution"), path: "/a-propos" },
    { label: t("nav.services"), path: "/services", hasDropdown: true, dropdownKey: "services", items: servicesMenu },
    { label: t("nav.doctors"), path: "/medecins" },
    {
      label: t("nav.training"), path: "/centre-de-formation", hasDropdown: true, dropdownKey: "training",
      items: [
        { label: t("nav.trainingMenu.catalog"), path: "/centre-de-formation#formations" },
        { label: t("nav.trainingMenu.knowledge"), path: "/centre-de-formation#connaissances" },
        { label: t("nav.trainingMenu.register"), path: "/rendez-vous" },
      ],
    },
    { label: t("nav.researchInnovationShort"), path: "/recherche-et-innovation" },
    { label: t("nav.news"), path: "/actualites" },
    {
      label: t("nav.resources"), hasDropdown: true, dropdownKey: "resources",
      items: [
        { label: t("nav.resourcesMenu.patientJourney"), path: "/parcours-patient" },
        { label: t("nav.resourcesMenu.patientResources"), path: "/patient-resources" },
        { label: t("nav.resourcesMenu.research"), path: "/research" },
        { label: t("nav.resourcesMenu.technicalPlatform"), path: "/plateau-technique" },
        { label: t("nav.resourcesMenu.publications"), path: "/publications" },
        { label: t("nav.resourcesMenu.gallery"), path: "/gallery" },
        { label: t("nav.resourcesMenu.faq"), path: "/faq" },
        { label: t("nav.resourcesMenu.careers"), path: "/careers" },
        { label: t("nav.resourcesMenu.testimonials"), path: "/temoignages" },
        { label: t("nav.resourcesMenu.lifeAtCenter"), path: "/vie-au-centre" },
        { label: t("nav.resourcesMenu.partners"), path: "/partenaires" },
        { label: t("nav.resourcesMenu.patientRights"), path: "/patient-rights" },
      ],
    },
    { label: t("nav.contact"), path: "/contact" },
  ];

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
            <a href="tel:+237657751413" className="flex items-center gap-1.5 hover:text-synapse-spark transition-colors">
              <Phone className="w-3 h-3" /> (+237) 657 751 413 / 651 681 474
            </a>
            <a href="mailto:admissions@inaref.com" className="flex items-center gap-1.5 hover:text-synapse-spark transition-colors">
              <Mail className="w-3 h-3" /> admissions@inaref.com
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span>{t("nav.topbar.hours")}</span>
            <span className="text-white/30">|</span>
            <span>{t("nav.topbar.location")}</span>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/95 backdrop-blur-xl shadow-md" : "bg-white"}`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            {/* Le logo est le seul retour à l'Accueil : il reste visible (texte de repli) même si l'image ne charge pas. */}
            <Link to="/" aria-label={`INAREF — ${t("nav.home")}`} onClick={() => { if (location.pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" }); }} className="flex items-center min-h-11">
              {logoFailed
                ? <span className="font-heading font-bold text-xl text-synapse-deep">INAREF</span>
                : <img src={LOGO} alt="INAREF" className="h-10 lg:h-12 w-auto object-contain" onError={() => setLogoFailed(true)} />}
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
                                <Link to="/services" className="text-synapse-deep font-semibold text-xs uppercase tracking-wide font-body hover:text-synapse-spark transition-colors block mb-2">{dept.label}</Link>
                                {dept.items.map((s) => (
                                  <Link key={s} to="/services" className="block text-synapse-slate text-xs py-0.5 hover:text-synapse-spark transition-colors font-body">— {s}</Link>
                                ))}
                              </div>
                            ))}
                            <div className="col-span-3 pt-4 border-t border-border/50 flex items-center justify-between">
                              <Link to="/services" className="text-synapse-deep font-semibold text-sm font-body hover:text-synapse-spark transition-colors">{t("nav.servicesMenu.seeAll")}</Link>
                              <Link to="/rendez-vous"><Button size="sm" className="bg-synapse-deep text-white rounded-full font-body text-xs">{t("nav.servicesMenu.book")}</Button></Link>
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
              <LanguageSwitcher className="inline-flex" />
              <button onClick={() => setSearchOpen(true)} aria-label={t("nav.search")} className="hidden lg:flex w-9 h-9 items-center justify-center rounded-xl text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen transition-colors">
                <Search className="w-4 h-4" />
              </button>
              <Link to="/rendez-vous" className="hidden lg:block">
                <Button size="sm" className="bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-full px-5 font-body text-sm">
                  <Calendar className="w-4 h-4 mr-1.5" /> {t("nav.appointment")}
                </Button>
              </Link>
              <button onClick={() => setSearchOpen(true)} aria-label={t("nav.search")} className="lg:hidden w-11 h-11 flex items-center justify-center rounded-xl hover:bg-synapse-linen transition-colors text-synapse-deep">
                <Search className="w-5 h-5" />
              </button>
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
              className="fixed inset-0 z-200 bg-synapse-deep/60 backdrop-blur-xs flex items-start justify-center pt-24 px-4"
              onClick={(e) => { if (e.target === e.currentTarget) setSearchOpen(false); }}>
              <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}
                className="w-full max-w-2xl">
                <GlobalSearchBar onClose={() => setSearchOpen(false)} />
                <p className="text-center text-white/50 text-xs font-body mt-3">{t("nav.searchHint")}</p>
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
                  <div className="px-4"><LanguageSwitcher /></div>
                  <a href="tel:+237657751413" className="flex items-center gap-2 px-4 py-2 text-sm text-synapse-slate font-body">
                    <Phone className="w-4 h-4 text-synapse-spark" /> (+237) 657 751 413
                  </a>
                  <Link to="/rendez-vous">
                    <Button className="w-full bg-synapse-deep text-white rounded-xl font-body">{t("nav.servicesMenu.book")}</Button>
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