import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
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
import KnowledgeCenter from '@/pages/KnowledgeCenter';
import Contact from '@/pages/Contact';
import PatientJourney from '@/pages/PatientJourney';
import SearchResults from '@/pages/SearchResults';
import TrainingCenter from '@/pages/TrainingCenter';
import FAQ from '@/pages/FAQ';
import DoctorProfile from '@/pages/DoctorProfile';
import PatientResources from '@/pages/PatientResources';
import Research from '@/pages/Research';
import Gallery from '@/pages/Gallery';
import Testimonials from '@/pages/Testimonials';
import Careers from '@/pages/Careers';

// Auth pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

// Admin pages
import AdminLayout from '@/components/admin/AdminLayout';
import SupabaseAdminGuard from '@/components/admin/SupabaseAdminGuard';
import AdminLogin from '@/pages/AdminLogin';
import AdminDashboard from '@/pages/admin/Dashboard';
import AdminAppointments from '@/pages/admin/Appointments';
import AdminContacts from '@/pages/admin/Contacts';
import AdminArticles from '@/pages/admin/Articles';
import AdminDoctors from '@/pages/admin/Doctors';
import AdminNewsletter from '@/pages/admin/Newsletter';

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
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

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
        <Route path="/centre-de-connaissances" element={<KnowledgeCenter />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/parcours-patient" element={<PatientJourney />} />
        <Route path="/recherche" element={<SearchResults />} />
        <Route path="/centre-de-formation" element={<TrainingCenter />} />
        <Route path="/patient-resources" element={<PatientResources />} />
        <Route path="/research" element={<Research />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/careers" element={<Careers />} />
      </Route>

      {/* Admin login — public */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin routes — protected by Supabase Auth */}
      <Route element={<SupabaseAdminGuard />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/rendez-vous" element={<AdminAppointments />} />
          <Route path="/admin/contacts" element={<AdminContacts />} />
          <Route path="/admin/articles" element={<AdminArticles />} />
          <Route path="/admin/medecins" element={<AdminDoctors />} />
          <Route path="/admin/newsletter" element={<AdminNewsletter />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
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
  )
}

export default App