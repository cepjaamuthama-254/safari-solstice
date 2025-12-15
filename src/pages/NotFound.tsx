import { Link } from "react-router-dom";
import { Home, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";

const NotFound = () => {
  return (
    <>
      <SEO
        title="404 - Page Not Found"
        description="The page you're looking for doesn't exist."
      />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-accent to-primary p-4">
        <div className="text-center max-w-2xl mx-auto">
          <div className="mb-8">
            <Compass className="h-24 w-24 mx-auto text-white opacity-80 animate-pulse" />
          </div>
          <h1 className="text-8xl font-bold text-white mb-4 drop-shadow-lg">404</h1>
          <h2 className="text-3xl font-semibold text-white mb-4">Oops! You've Wandered Off the Trail</h2>
          <p className="text-xl text-white/90 mb-8">
            Looks like this path doesn't exist in our safari. Let's get you back on track!
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
              <Link to="/">
                <Home className="mr-2 h-5 w-5" />
                Return Home
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-white/20 text-white border-white/50 hover:bg-white/30">
              <Link to="/contact">
                Contact Us
              </Link>
            </Button>
          </div>
          <div className="mt-12 pt-8 border-t border-white/20">
            <p className="text-sm text-white/70">
              Made by{' '}
              <a
                href="https://mikelabs.co.ke"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:underline font-semibold"
              >
                MikeLabs
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;
