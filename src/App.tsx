import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import { AdminLayout } from "./components/admin/AdminLayout";
import Header from "./components/Header";
import Footer from "./components/Footer";
import FloatingCTAs from "./components/FloatingCTAs";
import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import Packages from "./pages/Packages";
import PackageDetail from "./pages/PackageDetail";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import ServerError from "./pages/ServerError";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPackages from "./pages/admin/AdminPackages";
import AdminPackageEditor from "./pages/admin/AdminPackageEditor";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminGallery from "./pages/admin/AdminGallery";
import AdminContacts from "./pages/admin/AdminContacts";
import ImageBackgroundRemover from "./components/ImageBackgroundRemover";
import SupabaseAdminLogin from "./pages/admin/SupabaseAdminLogin";
import SupabaseAdminDashboard from "./pages/admin/SupabaseAdminDashboard";
import SupabaseAdminPackages from "./pages/admin/SupabaseAdminPackages";
import SupabasePackageEditor from "./pages/admin/SupabasePackageEditor";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null;
}

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AdminAuthProvider>
              <Routes>
              {/* Supabase Admin routes (new CMS) */}
              <Route path="/admin" element={<SupabaseAdminLogin />} />
              <Route path="/admin/dashboard" element={<SupabaseAdminDashboard />} />
              <Route path="/admin/packages" element={<SupabaseAdminPackages />} />
              <Route path="/admin/packages/new" element={<SupabasePackageEditor />} />
              <Route path="/admin/packages/:id" element={<SupabasePackageEditor />} />
              
              {/* Legacy Admin routes (PHP backend) */}
              <Route path="/admin-legacy/login" element={<AdminLogin />} />
              <Route path="/admin-legacy" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="packages" element={<AdminPackages />} />
                <Route path="packages/new" element={<AdminPackageEditor />} />
                <Route path="packages/:id/edit" element={<AdminPackageEditor />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="gallery" element={<AdminGallery />} />
                <Route path="contacts" element={<AdminContacts />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="audit-logs" element={<div className="text-center py-12">Audit Logs (Coming Soon)</div>} />
                <Route path="account" element={<div className="text-center py-12">My Account (Coming Soon)</div>} />
              </Route>

              {/* Public routes */}
              <Route path="*" element={
                <div className="flex flex-col min-h-screen">
                  <ScrollToTop />
                  <Header />
                  <main className="flex-grow animate-fade-in">
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/services" element={<Services />} />
                      <Route path="/packages" element={<Packages />} />
                      <Route path="/packages/:slug" element={<PackageDetail />} />
                      <Route path="/gallery" element={<Gallery />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/tools/remove-bg" element={<ImageBackgroundRemover />} />
                      <Route path="/500" element={<ServerError />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                  <Footer />
                  <FloatingCTAs />
                </div>
              } />
              </Routes>
            </AdminAuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
