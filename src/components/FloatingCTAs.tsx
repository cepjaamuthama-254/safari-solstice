import { useState } from 'react';
import { MessageCircle, X, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FloatingCTAs = () => {
  const [showWhatsAppOptions, setShowWhatsAppOptions] = useState(false);

  const whatsappNumbers = [
    { number: '+254732210344', label: '+254 732 210 344' },
    { number: '+254720827020', label: '+254 720 827 020' },
  ];

  const createWhatsAppLink = (number: string) => {
    const message = encodeURIComponent('Hello Bush & Wine Adventures, I would like to inquire about your packages.');
    return `https://wa.me/${number.replace(/\D/g, '')}?text=${message}`;
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      {/* WhatsApp Options */}
      {showWhatsAppOptions && (
        <div className="bg-card rounded-2xl shadow-lg p-4 animate-scale-in border border-border">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold">Choose WhatsApp Number</h4>
            <button
              onClick={() => setShowWhatsAppOptions(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {whatsappNumbers.map((contact) => (
              <a
                key={contact.number}
                href={createWhatsAppLink(contact.number)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-primary-foreground rounded-xl transition-all hover:scale-105 text-sm"
              >
                <Phone className="h-4 w-4" />
                {contact.label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Main WhatsApp Button */}
      <Button
        onClick={() => setShowWhatsAppOptions(!showWhatsAppOptions)}
        size="lg"
        className="rounded-full w-14 h-14 bg-[#25D366] hover:bg-[#20BA5A] shadow-lg hover:shadow-xl transition-all hover:scale-110"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    </div>
  );
};

export default FloatingCTAs;
