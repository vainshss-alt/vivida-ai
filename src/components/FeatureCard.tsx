import { Card } from "@/components/ui/card";
import { ReactNode } from "react";
import { Link } from "react-router-dom";

interface FeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  gradient: string;
  link: string;
}

export const FeatureCard = ({ icon, title, description, gradient, link }: FeatureCardProps) => {
  return (
    <Link to={link}>
      <Card className="glass-card p-8 border-white/10 hover:scale-105 transition-all duration-300 group cursor-pointer">
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-6 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-shadow`}>
          <div className="text-white">{icon}</div>
        </div>
        <h3 className="text-2xl font-display font-bold mb-4 group-hover:gradient-text transition-all">
          {title}
        </h3>
        <p className="text-muted-foreground leading-relaxed">
          {description}
        </p>
      </Card>
    </Link>
  );
};
