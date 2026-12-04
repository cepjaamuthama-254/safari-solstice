import { Award, MapPin, Users, Heart } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Card } from '@/components/ui/card';
import SEO from '@/components/SEO';
import aboutHero from '@/assets/about-hero.jpeg';

const About = () => {
  return (
    <>
      <Helmet><link rel="preload" as="image" href={aboutHero} fetchPriority="high" /></Helmet>
      <SEO
        title="About Bush & Wine Adventures | Expert Safari & Travel Company Kenya"
        description="Learn about Bush & Wine Adventures - your trusted partner for safari adventures, beach holidays, and cultural tours across Kenya and East Africa. Licensed, experienced, and passionate about creating unforgettable memories."
      />
      
      {/* Hero */}
      <section className="relative h-96 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={aboutHero}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[34%_center] md:object-center"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-primary/70" />
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">About Us</h1>
          <p className="text-xl">Your Trusted Travel Partner in East Africa</p>
        </div>
      </section>

      {/* Company Profile */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="prose prose-lg mx-auto">
            <h2 className="text-4xl font-bold mb-6 text-primary">Who We Are</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              Bush & Wine Adventures is a premier travel and safari company based in Nairobi, Kenya. We specialize in creating
              unforgettable experiences across Kenya and East Africa, from thrilling wildlife safaris to relaxing coastal getaways,
              cultural tours, and spiritual pilgrimages.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              With years of experience in the tourism industry, our team of dedicated professionals is passionate about showcasing
              the natural beauty, diverse wildlife, and rich cultural heritage of our region. We pride ourselves on delivering
              personalized service, expert guidance, and exceptional value to every guest.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-sand-light dark:bg-sand-dark">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-foreground">Why Choose Bush & Wine Adventures</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="p-6 text-center card-hover">
              <Award className="h-16 w-16 mx-auto mb-4 text-accent" />
              <h3 className="text-xl font-semibold mb-3">Licensed & Certified</h3>
              <p className="text-muted-foreground">
                Fully licensed travel agent with all necessary certifications and permits
              </p>
            </Card>
            <Card className="p-6 text-center card-hover">
              <Users className="h-16 w-16 mx-auto mb-4 text-accent" />
              <h3 className="text-xl font-semibold mb-3">Expert Team</h3>
              <p className="text-muted-foreground">
                Professional guides with deep local knowledge and years of experience
              </p>
            </Card>
            <Card className="p-6 text-center card-hover">
              <MapPin className="h-16 w-16 mx-auto mb-4 text-accent" />
              <h3 className="text-xl font-semibold mb-3">Local Expertise</h3>
              <p className="text-muted-foreground">
                Based in Nairobi with intimate knowledge of Kenya and East Africa
              </p>
            </Card>
            <Card className="p-6 text-center card-hover">
              <Heart className="h-16 w-16 mx-auto mb-4 text-accent" />
              <h3 className="text-xl font-semibold mb-3">Personalized Service</h3>
              <p className="text-muted-foreground">
                Tailored itineraries and dedicated support for your unique needs
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-12">
            <h2 className="text-4xl font-bold mb-6 text-primary">Our Mission</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              To provide exceptional travel experiences that connect our guests with the natural wonders, wildlife, and cultures
              of East Africa, while promoting sustainable tourism and supporting local communities.
            </p>
          </div>
          
          <div>
            <h2 className="text-4xl font-bold mb-6 text-primary">Our Values</h2>
            <ul className="space-y-4 text-lg text-muted-foreground">
              <li className="flex items-start gap-3">
                <span className="text-accent text-2xl">✓</span>
                <span><strong>Excellence:</strong> We strive for the highest standards in every aspect of our service</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent text-2xl">✓</span>
                <span><strong>Integrity:</strong> Honest, transparent, and ethical in all our dealings</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent text-2xl">✓</span>
                <span><strong>Sustainability:</strong> Committed to responsible tourism and environmental conservation</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent text-2xl">✓</span>
                <span><strong>Passion:</strong> Genuinely enthusiastic about sharing the beauty of our region</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
