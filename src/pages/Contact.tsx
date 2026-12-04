import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import ResponsiveCardImage from '@/components/ResponsiveCardImage';
import { useToast } from '@/hooks/use-toast';
import SEO from '@/components/SEO';
import heroBeach from '@/assets/hero-beach.jpg';
import mpesaLogo from '@/assets/mpesa-logo.png';
import paymentMethods from '@/assets/payment-methods.png';
import paypalLogo from '@/assets/paypal-logo.png';
import { supabase } from '@/integrations/supabase/client';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const Contact = () => {
  const { toast } = useToast();
  const { getSetting } = useSiteSettings();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    package: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contactTitle = getSetting('contact_page', 'title', 'Contact Us');
  const contactSubtitle = getSetting('contact_page', 'subtitle', "Let's Plan Your Next Adventure");
  const formTitle = getSetting('contact_page', 'form_title', 'Send us a Message');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Call edge function for contact form submission
      const { data, error } = await supabase.functions.invoke('send-contact-email', {
        body: formData,
      });

      if (error) {
        throw error;
      }

      toast({
        title: "Message Sent!",
        description: data?.message || "Thank you for contacting us. We'll get back to you soon.",
      });
      setFormData({ name: '', email: '', phone: '', package: '', message: '' });
    } catch (error: any) {
      console.error('Contact form error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <>
      <Helmet><link rel="preload" as="image" href={heroBeach} fetchPriority="high" /></Helmet>
      <SEO
        title="Contact Bush & Wine Adventures | Book Your Safari or Beach Holiday"
        description="Get in touch with Bush & Wine Adventures. Call, email, or WhatsApp us to book your safari, beach holiday, or custom tour in Kenya and East Africa."
      />

      {/* Hero */}
      <section className="relative h-96 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroBeach}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[center_52%]"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70" />
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{contactTitle}</h1>
          <p className="text-xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{contactSubtitle}</p>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Contact Form */}
            <Card className="p-8">
              <h2 className="text-3xl font-bold mb-6 text-primary">{formTitle}</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    Full Name *
                  </label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email *
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium mb-2">
                    Phone Number *
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="+254 xxx xxx xxx"
                  />
                </div>
                <div>
                  <label htmlFor="package" className="block text-sm font-medium mb-2">
                    Interested Package (Optional)
                  </label>
                  <Input
                    id="package"
                    name="package"
                    value={formData.package}
                    onChange={handleChange}
                    placeholder="e.g., Masai Mara Safari"
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-2">
                    Message *
                  </label>
                  <Textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    placeholder="Tell us about your travel plans..."
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary-hover"
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </Button>

                {/* Payment Methods */}
                <div className="mt-8 space-y-4">
                  <h3 className="text-lg font-semibold text-center mb-4">Payment Options</h3>
                  <div className="flex flex-col gap-3 items-center">
                    <div className="bg-card border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300 w-full max-w-[200px]">
                      <ResponsiveCardImage src={mpesaLogo} alt="Lipa Na M-PESA" className="w-full h-auto object-contain" loading="lazy" />
                    </div>
                    <div className="bg-card border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300 w-full max-w-[200px]">
                      <ResponsiveCardImage src={paymentMethods} alt="Accepted Payment Methods: Visa, MasterCard, Maestro" className="w-full h-auto object-contain" loading="lazy" />
                    </div>
                    <div className="bg-card border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300 w-full max-w-[200px]">
                      <ResponsiveCardImage src={paypalLogo} alt="PayPal Accepted" className="w-full h-auto object-contain" loading="lazy" />
                    </div>
                  </div>
                </div>
              </form>
            </Card>

            {/* Contact Info */}
            <div className="space-y-6">
              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <MapPin className="h-6 w-6 text-accent flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Office Address</h3>
                    <p className="text-muted-foreground">
                      Liaison House, State House Ave<br />
                      CSRD, Nairobi<br />
                      Kenya
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <Phone className="h-6 w-6 text-accent flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Phone Numbers</h3>
                    <div className="space-y-1">
                      <a href="tel:+254732210344" className="block text-muted-foreground hover:text-accent transition-colors">
                        +254 732 210 344
                      </a>
                      <a href="tel:+254720827020" className="block text-muted-foreground hover:text-accent transition-colors">
                        +254 720 827 020
                      </a>
                      <a href="tel:+254204400664" className="block text-muted-foreground hover:text-accent transition-colors">
                        +254 20 4400 664
                      </a>
                      <a href="tel:+254777400664" className="block text-muted-foreground hover:text-accent transition-colors">
                        +254 777 400 664
                      </a>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <Mail className="h-6 w-6 text-accent flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Email</h3>
                    <div className="space-y-1">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Safari Bookings:</p>
                        <a
                          href="mailto:safaris@bushwineadventures.co.ke"
                          className="text-muted-foreground hover:text-accent transition-colors"
                        >
                          safaris@bushwineadventures.co.ke
                        </a>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">General Inquiries:</p>
                        <a
                          href="mailto:info@bushwineadventures.co.ke"
                          className="text-muted-foreground hover:text-accent transition-colors"
                        >
                          info@bushwineadventures.co.ke
                        </a>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Careers:</p>
                        <a
                          href="mailto:careers@bushwineadventures.co.ke"
                          className="text-muted-foreground hover:text-accent transition-colors"
                        >
                          careers@bushwineadventures.co.ke
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-accent/10 border-accent">
                <div className="flex items-start gap-4">
                  <MessageCircle className="h-6 w-6 text-accent flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-3">WhatsApp Us</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Get instant responses to your queries via WhatsApp
                    </p>
                    <div className="space-y-2">
                      <a
                        href="https://wa.me/254732210344?text=Hello%20Bush%20%26%20Wine%20Adventures"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button className="w-full bg-[#25D366] hover:bg-[#20BA5A]">
                          <MessageCircle className="mr-2 h-4 w-4" />
                          +254 732 210 344
                        </Button>
                      </a>
                      <a
                        href="https://wa.me/254720827020?text=Hello%20Bush%20%26%20Wine%20Adventures"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button className="w-full bg-[#25D366] hover:bg-[#20BA5A]">
                          <MessageCircle className="mr-2 h-4 w-4" />
                          +254 720 827 020
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Map */}
              <Card className="p-0 overflow-hidden">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.815546978362!2d36.8145!3d-1.2864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMcKwMTcnMTEuMCJTIDM2wrA0OCc1Mi4yIkU!5e0!3m2!1sen!2ske!4v1234567890"
                  width="100%"
                  height="300"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Bush & Wine Adventures Office Location"
                />
              </Card>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
