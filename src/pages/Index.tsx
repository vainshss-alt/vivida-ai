import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Image, Video, Mic, Zap, Shield, Infinity, LogOut, User, Box } from "lucide-react";
import { FeatureCard } from "@/components/FeatureCard";
import { PricingCard } from "@/components/PricingCard";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const Index = () => {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error('Failed to log out');
    } else {
      toast.success('Logged out successfully');
      navigate('/auth');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-card border-0 border-b border-white/10">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-8 h-8 text-primary animate-glow" />
              <span className="text-2xl font-display font-bold gradient-text">PromptVerse</span>
            </div>
            <p className="text-xs text-muted-foreground">Made by Satyajitsinh Vaish</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="text-foreground hover:text-primary">
              Features
            </Button>
            <Button variant="ghost" className="text-foreground hover:text-primary">
              Pricing
            </Button>
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4" />
                  <span>{user.email}</span>
                </div>
                <Button onClick={handleLogout} variant="outline" size="sm">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <Button onClick={() => navigate('/auth')} className="bg-gradient-primary hover:scale-105 transition-transform glow-primary">
                Get Started
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto text-center max-w-5xl">
          <div className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full mb-8 animate-slide-up">
            <Zap className="w-4 h-4 text-accent" />
            <span className="text-sm text-muted-foreground">AI-Powered Creative Studio</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-display font-bold mb-6 animate-slide-up leading-tight">
            Create Anything from{" "}
            <span className="gradient-text">Text</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto animate-fade-in">
            Transform your ideas into stunning images, videos, and lifelike speech with the power of AI. 
            Get 3 free generations when you sign up—then subscribe to continue creating.
          </p>

          <div className="flex items-center justify-center gap-4 animate-slide-up">
            <Link to="/image-generator">
              <Button size="lg" className="bg-gradient-primary hover:scale-105 transition-transform glow-primary text-lg px-8">
                Start Creating Free
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-primary/50 hover:bg-primary/10" onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}>
              View Pricing
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-20 max-w-3xl mx-auto">
            <div className="glass-card p-6 rounded-2xl">
              <div className="text-4xl font-display font-bold gradient-text mb-2">10K+</div>
              <div className="text-muted-foreground">Creations Daily</div>
            </div>
            <div className="glass-card p-6 rounded-2xl">
              <div className="text-4xl font-display font-bold gradient-text mb-2">99.9%</div>
              <div className="text-muted-foreground">Uptime</div>
            </div>
            <div className="glass-card p-6 rounded-2xl">
              <div className="text-4xl font-display font-bold gradient-text mb-2">5K+</div>
              <div className="text-muted-foreground">Happy Users</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-display font-bold mb-4">
              Powerful <span className="gradient-text">AI Features</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Multiple creative tools, endless possibilities
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Image className="w-8 h-8" />}
              title="Text to Image"
              description="Generate stunning, high-quality images from your text prompts in seconds"
              gradient="from-primary to-secondary"
              link="/image-generator"
            />
            <FeatureCard
              icon={<Video className="w-8 h-8" />}
              title="Text to Video"
              description="Transform text into captivating videos with AI-powered animation"
              gradient="from-secondary to-accent"
              link="/video-generator"
            />
            <FeatureCard
              icon={<Mic className="w-8 h-8" />}
              title="Text to Speech"
              description="Coming Soon - Convert text to natural, human-like speech"
              gradient="from-accent to-primary"
              link="/text-to-speech"
            />
            <FeatureCard
              icon={<Box className="w-8 h-8" />}
              title="3D Animation"
              description="Interactive 3D character with animated movements and controls"
              gradient="from-primary to-accent"
              link="/character-animation"
            />
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="glass-card p-8 border-white/10">
              <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center mb-6 glow-primary">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-display font-bold mb-4">Lightning Fast</h3>
              <p className="text-muted-foreground">
                Generate content in seconds with our optimized AI models
              </p>
            </Card>

            <Card className="glass-card p-8 border-white/10">
              <div className="w-16 h-16 rounded-full bg-gradient-accent flex items-center justify-center mb-6 glow-accent">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-display font-bold mb-4">Secure & Private</h3>
              <p className="text-muted-foreground">
                Your data is encrypted and never shared with third parties
              </p>
            </Card>

            <Card className="glass-card p-8 border-white/10">
              <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center mb-6 glow-secondary">
                <Infinity className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-display font-bold mb-4">Unlimited Creativity</h3>
              <p className="text-muted-foreground">
                No limits on what you can create with your imagination
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-display font-bold mb-4">
              Simple <span className="gradient-text">Pricing</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Start free, upgrade when you're ready
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <PricingCard
              title="Image Generator"
              price="₹29"
              period="month"
              features={[
                "Unlimited image generations",
                "60 credits per month",
                "High-resolution downloads",
                "Priority processing",
                "Commercial license",
              ]}
              gradient="from-primary to-secondary"
              link="/image-generator"
            />
            <PricingCard
              title="Image & Video Combo"
              price="₹69"
              period="month"
              features={[
                "Unlimited image generations",
                "Unlimited video generations",
                "60 credits per month",
                "20 second videos",
                "Priority processing",
                "Commercial license",
              ]}
              gradient="from-primary to-accent"
              featured
              link="/image-generator"
            />
            <PricingCard
              title="Video Generator"
              price="₹49"
              period="month"
              features={[
                "Unlimited video generations",
                "60 credits per month",
                "20 second videos",
                "Priority rendering",
                "Commercial license",
              ]}
              gradient="from-secondary to-accent"
              link="/video-generator"
            />
          </div>

          <div className="text-center mt-12">
            <p className="text-muted-foreground mb-6">
              New users get 3 free generations. Subscribe to any plan for unlimited access.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-4xl">
          <Card className="glass-card p-12 border-white/10 text-center">
            <h2 className="text-4xl font-display font-bold mb-6">
              Ready to Create <span className="gradient-text">Something Amazing?</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of creators using PromptVerse to bring their ideas to life
            </p>
            <Link to="/image-generator">
              <Button size="lg" className="bg-gradient-primary hover:scale-105 transition-transform glow-primary text-lg px-12">
                Get Started Now
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-6">
        <div className="container mx-auto text-center text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-primary" />
            <span className="text-xl font-display font-bold gradient-text">PromptVerse</span>
          </div>
          <p>© 2025 PromptVerse. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
