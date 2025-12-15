import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

const SEO = ({
  title = 'Bush & Wine Adventures — Expert Safari & Coastal Packages, Kenya',
  description = 'Explore Kenya and East Africa with Bush & Wine Adventures. Safaris, beach escapes, cultural tours, and custom packages — book online or message us on WhatsApp.',
  image = 'https://bushwineadventures.co.ke/og-image.jpg',
  url = 'https://bushwineadventures.co.ke',
}: SEOProps) => {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      
      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      
      {/* Additional SEO */}
      <link rel="canonical" href={url} />
    </Helmet>
  );
};

export default SEO;
