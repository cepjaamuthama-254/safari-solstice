import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube } from 'lucide-react';
import { SiTiktok, SiThreads, SiX } from 'react-icons/si';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { getSetting } = useSiteSettings();

  // Social URLs
  const facebookUrl = getSetting('footer_socials', 'facebook_url', 'https://www.facebook.com/BushWineAdventures');
  const instagramUrl = getSetting('footer_socials', 'instagram_url', 'https://instagram.com/bushandwineadventures');
  const youtubeUrl = getSetting('footer_socials', 'youtube_url', 'https://youtube.com/@bushwineadventures');
  const twitterUrl = getSetting('footer_socials', 'twitter_url', 'https://x.com/BushnWine');
  const tiktokUrl = getSetting('footer_socials', 'tiktok_url', 'https://www.tiktok.com/@bushwineadventures');
  const threadsUrl = getSetting('footer_socials', 'threads_url', 'https://www.threads.net/@bushandwineadventures');

  // Contact details
  const addressLine1 = getSetting('footer_contact', 'address_line1', 'Liaison House, State House Ave, CSRD, Nairobi');
  const addressLine2 = getSetting('footer_contact', 'address_line2', 'P.O. Box 28331-00100, Nairobi, Kenya');
  const phone1 = getSetting('footer_contact', 'phone_1', '+254 732 210 344');
  const phone2 = getSetting('footer_contact', 'phone_2', '+254 720 827 020');
  const emailSafaris = getSetting('footer_contact', 'email_safaris', 'safaris@bushwineadventures.co.ke');
  const emailInfo = getSetting('footer_contact', 'email_info', 'info@bushwineadventures.co.ke');
  const emailCareers = getSetting('footer_contact', 'email_careers', 'careers@bushwineadventures.co.ke');

  // Text content
  const companyTagline = getSetting('footer_text', 'company_tagline', 'Your trusted partner for unforgettable safari and coastal adventures across Kenya and East Africa.');
  const socialsLabel = getSetting('footer_text', 'socials_label', 'Follow us on socials:');
  const copyrightText = getSetting('footer_text', 'copyright_text', 'Bush & Wine Adventures. All rights reserved.');

  // Popular package links
  const package1Name = getSetting('footer_links', 'package_1_name', 'Masai Mara Safari');
  const package1Url = getSetting('footer_links', 'package_1_url', '/packages/masai-mara-flying-safari');
  const package2Name = getSetting('footer_links', 'package_2_name', 'Beach Holidays');
  const package2Url = getSetting('footer_links', 'package_2_url', '/packages/christmas-new-year-neptune-beach');
  const package3Name = getSetting('footer_links', 'package_3_name', 'Grizzly Circuit');
  const package3Url = getSetting('footer_links', 'package_3_url', '/packages/grizzly-circuit-6-days');
  const package4Name = getSetting('footer_links', 'package_4_name', 'Pilgrimage Tours');
  const package4Url = getSetting('footer_links', 'package_4_url', '/packages/egypt-israel-pilgrimage-10-days');

  return (
    <footer className="bg-muted dark:bg-forest-deep text-foreground dark:text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-accent">Bush & Wine Adventures</h3>
            <p className="text-sm text-muted-foreground dark:text-gray-300 mb-4">
              {companyTagline}
            </p>
            <p className="text-sm font-semibold mb-3">{socialsLabel}</p>
            <div className="flex flex-wrap gap-3">
              {facebookUrl && (
                <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="Facebook">
                  <Facebook className="h-6 w-6 text-[#1877F2]" />
                </a>
              )}
              {instagramUrl && (
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="Instagram">
                  <Instagram className="h-6 w-6 text-[#E4405F]" />
                </a>
              )}
              {youtubeUrl && (
                <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="YouTube">
                  <Youtube className="h-6 w-6 text-[#FF0000]" />
                </a>
              )}
              {twitterUrl && (
                <a href={twitterUrl} target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="X (Twitter)">
                  <SiX className="h-6 w-6 text-black" />
                </a>
              )}
              {tiktokUrl && (
                <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="TikTok">
                  <SiTiktok className="h-6 w-6 text-black" />
                </a>
              )}
              {threadsUrl && (
                <a href={threadsUrl} target="_blank" rel="noopener noreferrer" className="bg-white rounded-full p-2 hover:scale-110 transition-transform" aria-label="Threads">
                  <SiThreads className="h-6 w-6 text-black" />
                </a>
              )}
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
              <li><Link to={package1Url} className="hover:text-accent transition-colors">{package1Name}</Link></li>
              <li><Link to={package2Url} className="hover:text-accent transition-colors">{package2Name}</Link></li>
              <li><Link to={package3Url} className="hover:text-accent transition-colors">{package3Name}</Link></li>
              <li><Link to={package4Url} className="hover:text-accent transition-colors">{package4Name}</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                <div className="flex flex-col">
                  <span>{addressLine1}</span>
                  <span className="mt-1">{addressLine2}</span>
                </div>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <div className="flex flex-col">
                  <a href={`tel:${phone1.replace(/\s/g, '')}`} className="hover:text-accent transition-colors">{phone1}</a>
                  <a href={`tel:${phone2.replace(/\s/g, '')}`} className="hover:text-accent transition-colors">{phone2}</a>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 mt-1 flex-shrink-0" />
                <div className="flex flex-col space-y-2 min-w-0">
                  <div>
                    <p className="text-xs font-semibold mb-0.5">Safari Bookings:</p>
                    <a href={`mailto:${emailSafaris}`} className="hover:text-accent transition-colors break-all">
                      {emailSafaris}
                    </a>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-0.5">General Inquiries:</p>
                    <a href={`mailto:${emailInfo}`} className="hover:text-accent transition-colors break-all">
                      {emailInfo}
                    </a>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-0.5">Careers:</p>
                    <a href={`mailto:${emailCareers}`} className="hover:text-accent transition-colors break-all">
                      {emailCareers}
                    </a>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border dark:border-gray-700 mt-8 pt-6 text-center text-sm text-muted-foreground dark:text-gray-400">
          <p>© {currentYear} {copyrightText}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
