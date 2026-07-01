import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Mail, ChevronDown, Search, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const services = [
  { label: "Médecine Générale", href: "/services?dept=medecine-generale" },
  { label: "Neurologie Adulte", href: "/services?dept=neurologie-adulte" },
  { label: "Neurologie Pédiatrique", href: "/services?dept=neurologie-pediatrique" },
  { label: "Rééducation Adulte & Gériatrique", href: "/services?dept=reeducation-adulte" },
  { label: "Rééducation Pédiatrique", href: "/services?dept=reeducation-pediatrique" },
  { label: "Rééducation Ostéoarticulaire", href: "/services?dept=reeducation-osteoarticulaire" },
];

const navLinks = [
  { label: "Accueil", href: "/" },
  { label: "À propos", href: "/a-propos" },
  { label: "Centre Médical", href: "/centre-medical" },
  { label: "Services", href: "/services", children: services },
  { label: "Médecins", href: "/medecins" },
  { label: "Actualités", href: "/actualites" },
  { label: "Centre de Connaissances", href: "/connaissances" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => { setIsOpen(false); setActiveDropdown(null); }, [location]);

  return (
    <>
      {/* Top Bar */}
      <div className="hidden lg:block bg-synapse-deep text-white/90 text-sm">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href="tel:+237657751413" className="flex items-center gap-1.5 hover:text-[#00D1FF] transition-colors">
              <Phone className="w-3.5 h-3.5" />
              (+237) 657 751 413
            </a>
            <a href="mailto:admissions@inaref.com" className="flex items-center gap-1.5 hover:text-[#00D1FF] transition-colors">
              <Mail className="w-3.5 h-3.5" />
              admissions@inaref.com
            </a>
          </div>
          <div className="flex items-center gap-4 text-white/70">
            <span>Odza, Yaoundé — Cameroun</span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/95 backdrop-blur-xl shadow-sm" : "bg-white"}`}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-synapse-deep flex items-center justify-center">
                <span className="text-white font-heading font-bold text-lg lg:text-xl">I</span>
              </div>
              <div className="hidden sm:block">
                <span className="font-heading font-bold text-synapse-deep text-lg lg:text-xl tracking-tight">INAREF</span>
                <p className="text-[10px] lg:text-xs text-synapse-slate leading-tight">Neurosciences & Rééducation</p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <div key={link.href} className="relative" onMouseEnter={() => link.children && setActiveDropdown(link.href)} onMouseLeave={() => setActiveDropdown(null)}>
                  <Link
                    to={link.href}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${location.pathname === link.href ? "text-synapse-deep bg-synapse-linen" : "text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen/50"}`}
                  >
                    {link.label}
                    {link.children && <ChevronDown className="w-3.5 h-3.5" />}
                  </Link>
                  {link.children && activeDropdown === link.href && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="absolute top-full left-0 mt-1 w-72 bg-white rounded-xl shadow-xl border border-border/50 p-2 z-50">
                      {link.children.map((child) => (
                        <Link key={child.href} to={child.href} className="block px-4 py-2.5 rounded-lg text-sm text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen transition-colors">
                          {child.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              <Link to="/recherche">
                <Button variant="ghost" size="icon" className="rounded-full text-synapse-slate hover:text-synapse-deep">
                  <Search className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/rendez-vous">
                <Button className="bg-synapse-deep hover:bg-synapse-deep/90 text-white rounded-full px-6 font-body text-sm">
                  <Calendar className="w-4 h-4 mr-2" />
                  Prendre RDV
                </Button>
              </Link>
            </div>

            {/* Mobile Toggle */}
            <button className="lg:hidden p-2 rounded-lg text-synapse-deep" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden bg-white border-t">
              <div className="px-4 py-4 space-y-1">
                {navLinks.map((link) => (
                  <div key={link.href}>
                    <Link to={link.href} className="block px-4 py-3 rounded-lg text-synapse-slate hover:text-synapse-deep hover:bg-synapse-linen font-medium transition-colors">
                      {link.label}
                    </Link>
                  </div>
                ))}
                <div className="pt-3 border-t mt-3 space-y-2">
                  <a href="tel:+237657751413" className="flex items-center gap-2 px-4 py-2 text-sm text-synapse-slate">
                    <Phone className="w-4 h-4" /> (+237) 657 751 413
                  </a>
                  <Link to="/rendez-vous">
                    <Button className="w-full bg-synapse-deep text-white rounded-full font-body">
                      <Calendar className="w-4 h-4 mr-2" /> Prendre rendez-vous
                    </Button>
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