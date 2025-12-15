import { Link } from "react-router-dom";
import { Home, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";

const ServerError = () => {
  return (
    <>
      <SEO
        title="500 - Server Error"
        description="Something went wrong on our server."
      />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-600 via-red-500 to-red-600 p-4">
        <div className="text-center max-w-2xl mx-auto">
          <div className="mb-8">
            <AlertTriangle className="h-24 w-24 mx-auto text-white opacity-80 animate-pulse" />
          </div>
          <h1 className="text-8xl font-bold text-white mb-4 drop-shadow-lg">500</h1>
          <h2 className="text-3xl font-semibold text-white mb-4">Something Went Wrong</h2>
          <p className="text-xl text-white/90 mb-8">
            Our server encountered an unexpected error. Our team has been notified and is working to fix the issue. Please try again later.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button asChild size="lg" className="bg-white text-red-600 hover:bg-white/90">
              <Link to="/">
                <Home className="mr-2 h-5 w-5" />
                Return Home
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white/20 text-white border-white/50 hover:bg-white/30"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="mr-2 h-5 w-5" />
              Try Again
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ServerError;
