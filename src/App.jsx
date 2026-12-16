import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { I18nProvider } from '@/i18n/I18nContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import RedirectHandler from '@/components/RedirectHandler';
import ProtectedRoute from '@/components/ProtectedRoute';

// Public pages
import SiteLayout from '@/components/layout/SiteLayout';
import Home from '@/pages/Home';
import About from '@/pages/About';
import Services from '@/pages/Services';
import ServiceDetail from '@/pages/ServiceDetail';
import Doctors from '@/pages/Doctors';
import Appointment from '@/pages/Appointment';
import Articles from '@/pages/Articles';
import ArticleDetail from '@/pages/ArticleDetail';
import Sitemap from '@/pages/Sitemap';
import Contact from '@/pages/Contact';
import PatientJourney from '@/pages/PatientJourney';
import SearchResults from '@/pages/SearchResults';
import TrainingCenter from '@/pages/TrainingCenter';
import FAQ from '@/pages/FAQ';
import DoctorProfile from '@/pages/DoctorProfile';
import PatientResources from '@/pages/PatientResources';
import Research from '@/pages/Research';
import ResearchInnovation from '@/pages/ResearchInnovation';
import Gallery from '@/pages/Gallery';
import Careers from '@/pages/Careers';
import Accessibility from '@/pages/Accessibility';
import TechnicalPlatform from '@/pages/TechnicalPlatform';
import QualitySafety from '@/pages/QualitySafety';
import AccessPlan from '@/pages/AccessPlan';
import Testimonials from '@/pages/Testimonials';
import Legal from '@/pages/Legal';
import LifeAtCenter from '@/pages/LifeAtCenter';
import Partners from '@/pages/Partners';
import PatientRights from '@/pages/PatientRights';

// Auth pages
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import NewsletterUnsubscribe from '@/pages/NewsletterUnsubscribe';

// Admin pages
import AdminLayout from '@/components/admin/AdminLayout';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminLogin from '@/pages/AdminLogin';
import AdminDashboard from '@/pages/admin/Dashboard';
import AdminAppointments from '@/pages/admin/Appointments';
import AdminContacts from '@/pages/admin/Contacts';
import AdminArticles from '@/pages/admin/Articles';
import AdminDoctors from '@/pages/admin/Doctors';
import AdminNewsletter from '@/pages/admin/Newsletter';
import AdminRequests from '@/pages/admin/Requests';
import AdminTeam from '@/pages/admin/Team';
import AdminSecurity from '@/pages/admin/Security';
import RequirePermission from '@/components/admin/RequirePermission';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin"></div>
          <p className="text-synapse-slate text-sm font-body">Chargement...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      {/* Auth routes */}
      <Route path="/login" element={<Navigate to="/admin/login" replace />} />
      <Route path="/register" element={<Navigate to="/admin/login" replace />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/newsletter/desinscription" element={<NewsletterUnsubscribe />} />

      {/* Public site routes */}
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/a-propos" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:id" element={<ServiceDetail />} />
        <Route path="/medecins" element={<Doctors />} />
        <Route path="/medecins/:id" element={<DoctorProfile />} />
        <Route path="/rendez-vous" element={<Appointment />} />
        <Route path="/actualites" element={<Articles />} />
        <Route path="/actualites/:id" element={<ArticleDetail />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/parcours-patient" element={<PatientJourney />} />
        <Route path="/recherche" element={<SearchResults />} />
        <Route path="/centre-de-formation" element={<TrainingCenter />} />
        <Route path="/patient-resources" element={<PatientResources />} />
        <Route path="/research" element={<Research />} />
        <Route path="/recherche-et-innovation" element={<ResearchInnovation />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/services-medicaux" element={<Services />} />
        <Route path="/plateau-technique" element={<TechnicalPlatform />} />
        <Route path="/accessibilite" element={<Accessibility />} />
        <Route path="/qualite-securite" element={<QualitySafety />} />
        <Route path="/acces" element={<AccessPlan />} />
        <Route path="/actualites-evenements" element={<Articles />} />
        <Route path="/publications" element={<Research />} />
        <Route path="/sitemap" element={<Sitemap />} />
        <Route path="/temoignages" element={<Testimonials />} />
        <Route path="/mentions-legales" element={<Legal />} />
        <Route path="/equipe-medicale" element={<Doctors />} />
        <Route path="/carriere" element={<Careers />} />
        <Route path="/services-details" element={<Services />} />
        <Route path="/services-details/:id" element={<ServiceDetail />} />
        <Route path="/vie-au-centre" element={<LifeAtCenter />} />
        <Route path="/partenaires" element={<Partners />} />
        <Route path="/patient-rights" element={<PatientRights />} />
      </Route>

      {/* Admin login — public */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin routes — protected by AdminGuard (backend session check) */}
      <Route element={<AdminGuard />}>
        <Route element={<AdminLayout />}>
          <Route element={<RequirePermission permission="content:read" />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/securite" element={<AdminSecurity />} />
            <Route path="/admin/articles" element={<AdminArticles />} />
            <Route path="/admin/medecins" element={<AdminDoctors />} />
          </Route>
          <Route element={<RequirePermission permission="crm:read" />}>
            <Route path="/admin/demandes" element={<AdminRequests />} />
            <Route path="/admin/rendez-vous" element={<AdminAppointments />} />
            <Route path="/admin/contacts" element={<AdminContacts />} />
          </Route>
          <Route element={<RequirePermission permission="newsletter:manage" />}>
            <Route path="/admin/newsletter" element={<AdminNewsletter />} />
          </Route>
          <Route element={<RequirePermission permission="users:manage" />}>
            <Route path="/admin/equipe" element={<AdminTeam />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <I18nProvider>
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <RedirectHandler />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
    </I18nProvider>
  )
}

export default App