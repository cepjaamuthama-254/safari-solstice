import { Link, useLocation } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube } from 'lucide-react';
import { SiTiktok, SiThreads, SiX } from 'react-icons/si';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  
  // Show Mikelabs credit only on 404 and Contact pages
  const showMikelabsCredit = location.pathname === '/contact' || location.pathname === '/404';

  return (
    <footer className="bg-muted dark:bg-forest-deep text-foreground dark:text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-accent">Bush & Wine Adventures</h3>
            <p className="text-sm text-muted-foreground dark:text-gray-300 mb-4">
              Your trusted partner for unforgettable safari and coastal adventures across Kenya and East Africa.
            </p>
            <p className="text-sm font-semibold mb-3">Follow us on socials:</p>
            <div className="flex flex-wrap gap-3">
              <a href="https://www.facebook.com/BushWineAdventures" target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="Facebook">
                <Facebook className="h-6 w-6 text-[#1877F2]" />
              </a>
              <a href="https://instagram.com/bushandwineadventures" target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="Instagram">
                <Instagram className="h-6 w-6 text-[#E4405F]" />
              </a>
              <a href="https://youtube.com/@bushwineadventures" target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="YouTube">
                <Youtube className="h-6 w-6 text-[#FF0000]" />
              </a>
              <a href="https://x.com/BushnWine" target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="X (Twitter)">
                <SiX className="h-6 w-6 text-black" />
              </a>
              <a href="https://www.tiktok.com/@bushwineadventures" target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="TikTok">
                <SiTiktok className="h-6 w-6 text-black" />
              </a>
              <a href="https://www.threads.net/@bushandwineadventures" target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="Threads">
                <SiThreads className="h-6 w-6 text-black" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-accent transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link to="/services" className="hover:text-accent transition-colors">Services</Link></li>
              <li><Link to="/packages" className="hover:text-accent transition-colors">Packages</Link></li>
              <li><Link to="/gallery" className="hover:text-accent transition-colors">Gallery</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Popular Packages */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Popular Packages</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/packages/masai-mara-flying-safari" className="hover:text-accent transition-colors">Masai Mara Safari</Link></li>
              <li><Link to="/packages/christmas-new-year-neptune-beach" className="hover:text-accent transition-colors">Beach Holidays</Link></li>
              <li><Link to="/packages/grizzly-circuit-6-days" className="hover:text-accent transition-colors">Grizzly Circuit</Link></li>
              <li><Link to="/packages/egypt-israel-pilgrimage-10-days" className="hover:text-accent transition-colors">Pilgrimage Tours</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                <div className="flex flex-col">
                  <span>Liaison House, State House Ave, CSRD, Nairobi</span>
                  <span className="mt-1">P.O. Box 28331-00100, Nairobi, Kenya</span>
                </div>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <div className="flex flex-col">
                  <a href="tel:+254732210344" className="hover:text-accent transition-colors">+254 732 210 344</a>
                  <a href="tel:+254720827020" className="hover:text-accent transition-colors">+254 720 827 020</a>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 mt-1 flex-shrink-0" />
                <div className="flex flex-col space-y-2 min-w-0">
                  <div>
                    <p className="text-xs font-semibold mb-0.5">Safari Bookings:</p>
                    <a href="mailto:safaris@bushwineadventures.co.ke" className="hover:text-accent transition-colors break-all">
                      safaris@bushwineadventures.co.ke
                    </a>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-0.5">General Inquiries:</p>
                    <a href="mailto:info@bushwineadventures.co.ke" className="hover:text-accent transition-colors break-all">
                      info@bushwineadventures.co.ke
                    </a>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-0.5">Careers:</p>
                    <a href="mailto:careers@bushwineadventures.co.ke" className="hover:text-accent transition-colors break-all">
                      careers@bushwineadventures.co.ke
                    </a>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border dark:border-gray-700 mt-8 pt-6 text-center text-sm text-muted-foreground dark:text-gray-400">
          <p>© {currentYear} Bush & Wine Adventures. All rights reserved.</p>
          {showMikelabsCredit && (
            <p className="mt-2">
              Made by{' '}
              <a 
                href="https://mikelabs.co.ke" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-accent hover:underline font-medium"
              >
                Mikelabs
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
