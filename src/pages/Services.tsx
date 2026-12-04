import { Briefcase, Ship, GraduationCap, Mountain, Trees, Plane, Car, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import SEO from '@/components/SEO';
import { Helmet } from 'react-helmet-async';

const Services = () => {
  const services = [
    {
      icon: Briefcase,
      title: 'CORPORATE INCENTIVE TOURS / CONFERENCES & SEMINARS',
      description: 'This ideal model focuses on the opportunity to shoulder clients\' needs in terms of organizing, coordinating and delivering the main core need of conferences, events and meetings so that clients can focus on other tasks.',
    },
    {
      icon: Ship,
      title: 'CRUISE TOURS',
      description: 'Organizing Cruise holiday destinations from the horn of Africa like 7 days highlights of Egypt (The Nile fiesta) cruise to Far East destination for 8 days Hong Kong in business and leisure travel.',
    },
    {
      icon: GraduationCap,
      title: 'DAY TOURS & EDUCATIONAL TOURS',
      description: 'We organize local tour excursions for groups and schools. Corporate team building designed for effective communication as well as for Chama and Investment groups.',
    },
    {
      icon: Trees,
      title: 'SCENIC TOURS AND SAFARIS IN EASTERN AFRICA',
      description: 'When tours and excursions in Eastern Africa come into mind, The Great Wildebeest Migration lingers, and an awe of excitement fills the air. We organize scenic adventures for the wild bush and wine points of Maasai Mara, Samburu, Tsavo, Serengeti to down South for beach parties and holiday in Lamu, Malindi, Mombasa, Dar es salaam and Zanzibar.',
    },
    {
      icon: Mountain,
      title: 'TREKKING TOURS',
      description: 'This comes with hikes, mountain climbing as well as bike riding in particular designed terrains and destinations. This leaves a yearning for more as an outdoor activity with different challenges and a lot to learn from.',
    },
    {
      icon: Info,
      title: 'EXCURSIONS',
      description: 'This entails arrangement for accommodation to local and international hotels and lodges, from tented camps to high starred hotels. Visit to Maasai Village tours and Samburu Villages as part of the packages. Looking at accommodation on the beach side, you will find Dive packages and Spa Packages.',
    },
    {
      icon: Plane,
      title: 'FLIGHT & TRAIN ARRANGEMENTS',
      description: 'Airline booking and air ticketing from domestic inbound travel to regional and international destinations all over the world. Finding the best alternative and affordable routes for our client while on leisure as well as business travel. This can be accompanied with an itinerary planning and travel insurance.',
    },
    {
      icon: Car,
      title: 'CAR RESERVATION AND AIRPORT TRANSFERS',
      description: 'We have a variety of road transport arrangements equipped for different needs of our clients such as 4*4 vehicles, saloon cars, 22 seater buses as well as adventure trucks.',
    },
  ];

  return (
    <>
      <Helmet>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="preload" as="image" href="https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1200&q=70" fetchPriority="high" />
      </Helmet>
      <SEO 
        title="Our Services - Bush & Wine Adventures"
        description="Explore our comprehensive travel services including safaris, cruises, corporate tours, trekking, and more across East Africa."
      />
      
      {/* Hero Section */}
      <section className="relative h-[40vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1200&q=70"
            srcSet="https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=640&q=68 640w, https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=960&q=70 960w, https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1200&q=70 1200w"
            sizes="100vw"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[center_45%]"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70" />
        </div>
        
        <div className="relative z-10 text-center text-white px-4 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
            Our Services
          </h1>
          <p className="text-xl md:text-2xl text-gray-100 max-w-2xl mx-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            Bush & Wine Adventures
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {services.map((service, idx) => {
              const Icon = service.icon;
              return (
                <Card 
                  key={idx} 
                  className="p-8 card-hover animate-fade-in"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div className="flex items-start gap-6">
                    <div className="flex-shrink-0">
                      <div className="h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center">
                        <Icon className="h-8 w-8 text-accent" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-3 text-foreground">{service.title}</h3>
                      <p className="text-foreground/80 leading-relaxed">{service.description}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Travel Information Card */}
          <Card className="mt-12 p-8 max-w-6xl mx-auto bg-primary/5 border-primary/20">
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0">
                <div className="h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center">
                  <Info className="h-8 w-8 text-accent" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-3 text-foreground">TRAVEL INFORMATION</h3>
                <p className="text-foreground/80 leading-relaxed">
                  We provide travel related information. This information includes visa/travel permit applications, 
                  health and vaccination requirements.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
};

export default Services;
