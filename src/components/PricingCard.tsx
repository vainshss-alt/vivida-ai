import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";

interface PricingCardProps {
  title: string;
  price: string;
  period: string;
  features: string[];
  gradient: string;
  featured?: boolean;
  link: string;
}

export const PricingCard = ({ 
  title, 
  price, 
  period, 
  features, 
  gradient, 
  featured,
  link 
}: PricingCardProps) => {
  return (
    <Card 
      className={`glass-card p-8 border-white/10 hover:scale-105 transition-all duration-300 ${
        featured ? 'border-primary glow-primary scale-105' : ''
      }`}
    >
      {featured && (
        <div className="text-center mb-4">
          <span className="inline-block bg-gradient-primary text-white text-sm px-4 py-1 rounded-full">
            Most Popular
          </span>
        </div>
      )}
      
      <h3 className="text-2xl font-display font-bold mb-2">{title}</h3>
      
      <div className="mb-6">
        <span className="text-5xl font-display font-bold gradient-text">{price}</span>
        <span className="text-muted-foreground">/{period}</span>
      </div>

      <Link to={link} className="block">
        <Button 
          className={`w-full mb-6 bg-gradient-to-br ${gradient} hover:scale-105 transition-transform`}
        >
          Subscribe Now
        </Button>
      </Link>

      <div className="space-y-4">
        {features.map((feature, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0 mt-0.5`}>
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="text-muted-foreground">{feature}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};
