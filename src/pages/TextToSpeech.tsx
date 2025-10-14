import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock } from "lucide-react";
import { Link } from "react-router-dom";

const TextToSpeech = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="fixed top-0 w-full z-50 glass-card border-0 border-b border-white/10">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-foreground hover:text-primary">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-xl font-display font-bold gradient-text">Text to Speech</h1>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-6">
        <div className="container mx-auto max-w-4xl">
          <Card className="glass-card p-12 border-white/10 text-center">
            <div className="flex flex-col items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-accent flex items-center justify-center glow-accent">
                <Clock className="w-10 h-10 text-white" />
              </div>
              
              <h2 className="text-4xl font-display font-bold">
                Coming <span className="gradient-text">Soon</span>
              </h2>
              
              <p className="text-xl text-muted-foreground max-w-lg">
                We're working hard to bring you amazing text-to-speech capabilities. 
                Stay tuned for updates!
              </p>
              
              <Link to="/">
                <Button className="bg-gradient-primary hover:scale-105 transition-transform glow-primary mt-4">
                  Back to Home
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TextToSpeech;
