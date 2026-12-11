import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabasePackagesService } from '@/services/supabasePackages';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import logo from '@/assets/bush-logo.png';

const preloadPage = (path: string) => {
  switch (path) {
    case '/': void import('@/pages/Index'); break;
    case '/about': void import('@/pages/About'); break;
    case '/services': void import('@/pages/Services'); break;
    case '/packages': void import('@/pages/Packages'); break;
    case '/gallery': void import('@/pages/Gallery'); break;
    case '/contact': void import('@/pages/Contact'); break;
    default: break;
  }
};

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const queryClient = useQueryClient();

  const preloadLink = (path: string) => {
    preloadPage(path);
    if (path === '/packages') {
      void queryClient.prefetchQuery({
        queryKey: ['published-packages'],
        queryFn: () => supabasePackagesService.getPublishedPackages(),
        staleTime: 5 * 60 * 1000,
      });
    }
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Packages', path: '/packages' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Contact', path: '/contact' },
  ];

  const whatsappLink = 'https://wa.me/254732210344?text=Hello%20Bush%20%26%20Wine%20Adventures';

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'bg-background/95 backdrop-blur-md shadow-md py-3' : 'bg-transparent py-6'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img 
              src={logo} 
              alt="Bush & Wine Adventures" 
              className="h-14 w-auto sm:h-16 transition-all rounded-lg"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onMouseEnter={() => preloadLink(link.path)}
                onFocus={() => preloadLink(link.path)}
                onTouchStart={() => preloadLink(link.path)}
                className={`text-sm font-medium transition-colors hover:text-accent ${
                  location.pathname === link.path ? 'text-accent' : 'text-foreground'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-3">
            <ThemeToggle />
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" className="gap-2">
                <Phone className="h-4 w-4" />
                WhatsApp
              </Button>
            </a>
            <Link to="/contact">
              <Button size="sm" className="bg-primary hover:bg-primary-hover gap-2">
                <Mail className="h-4 w-4" />
                Book Now
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden text-foreground"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 animate-fade-in bg-background/95 backdrop-blur-md rounded-lg p-4 shadow-lg">
            <nav className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onMouseEnter={() => preloadPage(link.path)}
                  onFocus={() => preloadPage(link.path)}
                  onTouchStart={() => preloadPage(link.path)}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-sm font-medium transition-colors hover:text-accent py-2 ${
                    location.pathname === link.path ? 'text-accent' : 'text-foreground'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="flex flex-col space-y-2 pt-3 border-t">
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm font-medium">Theme</span>
                  <ThemeToggle />
                </div>
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="w-full gap-2">
                    <Phone className="h-4 w-4" />
                    WhatsApp Us
                  </Button>
                </a>
                <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button size="sm" className="w-full bg-primary hover:bg-primary-hover gap-2">
                    <Mail className="h-4 w-4" />
                    Book Now
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
