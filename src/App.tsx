import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "next-themes";
import { lazy, Suspense, useEffect } from "react";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import FloatingCTAs from "./components/FloatingCTAs";

const AdminLayout = lazy(() =>
  import("./components/admin/AdminLayout").then((module) => ({ default: module.AdminLayout }))
);
const Index = lazy(() => import("./pages/Index"));
const About = lazy(() => import("./pages/About"));
const Services = lazy(() => import("./pages/Services"));
const Packages = lazy(() => import("./pages/Packages"));
const PackageDetail = lazy(() => import("./pages/PackageDetail"));
const SupabasePackageDetail = lazy(() => import("./pages/SupabasePackageDetail"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ServerError = lazy(() => import("./pages/ServerError"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminPackages = lazy(() => import("./pages/admin/AdminPackages"));
const AdminPackageEditor = lazy(() => import("./pages/admin/AdminPackageEditor"));
const AdminBookings = lazy(() => import("./pages/admin/AdminBookings"));
const AdminSiteSettings = lazy(() => import("./pages/admin/AdminSiteSettings"));
const AdminGallery = lazy(() => import("./pages/admin/AdminGallery"));
const AdminContacts = lazy(() => import("./pages/admin/AdminContacts"));
const AdminReviews = lazy(() => import("./pages/admin/AdminReviews"));
const Reviews = lazy(() => import("./pages/Reviews"));
const ImageBackgroundRemover = lazy(() => import("./components/ImageBackgroundRemover"));

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  return null;
}

const RouteLoading = () => (
  <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-live="polite">
    <span className="text-sm text-muted-foreground">Loading page…</span>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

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
                  <Route path="/admin/login" element={<Suspense fallback={<RouteLoading />}><AdminLogin /></Suspense>} />
                  <Route path="/admin" element={<Suspense fallback={<RouteLoading />}><AdminLayout /></Suspense>}>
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
                    <div className="flex min-h-screen flex-col">
                      <ScrollToTop />
                      <Header />
                      <main className="flex-grow animate-fade-in">
                        <Suspense fallback={<div className="min-h-[40vh]" aria-hidden="true" />}>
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
                        </Suspense>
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
