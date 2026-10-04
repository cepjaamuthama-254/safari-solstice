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
import SupabasePackageDetail from "./pages/SupabasePackageDetail";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import ServerError from "./pages/ServerError";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPackages from "./pages/admin/AdminPackages";
import AdminPackageEditor from "./pages/admin/AdminPackageEditor";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminSiteSettings from "./pages/admin/AdminSiteSettings";
import AdminGallery from "./pages/admin/AdminGallery";
import AdminContacts from "./pages/admin/AdminContacts";
import AdminReviews from "./pages/admin/AdminReviews";
import Reviews from "./pages/Reviews";
import ImageBackgroundRemover from "./components/ImageBackgroundRemover";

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
              {/* Admin routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="packages" element={<AdminPackages />} />
                <Route path="packages/new" element={<AdminPackageEditor />} />
                <Route path="packages/:id/edit" element={<AdminPackageEditor />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="gallery" element={<AdminGallery />} />
                <Route path="contacts" element={<AdminContacts />} />
                <Route path="reviews" element={<AdminReviews />} />
                <Route path="settings" element={<AdminSiteSettings />} />
                <Route path="account" element={<div className="text-center py-12">My Account (Coming Soon)</div>} />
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
                      <Route path="/package/:id" element={<SupabasePackageDetail />} />
                      <Route path="/gallery" element={<Gallery />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/reviews" element={<Reviews />} />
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
