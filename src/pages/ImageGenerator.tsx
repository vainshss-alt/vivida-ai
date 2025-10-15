import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Image, Download, Coins } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { supabase } from "@/integrations/supabase/client";
import { useCredits } from "@/hooks/useCredits";
import { useSubscription } from "@/hooks/useSubscription";
import { toast } from "sonner";
import { z } from "zod";

const styles = [
  { value: "3d", label: "3D" },
  { value: "2d", label: "2D" },
  { value: "realistic", label: "Realistic" },
  { value: "cartoon", label: "Cartoon" },
] as const;

type Style = typeof styles[number]["value"];

// Input validation schema
const promptSchema = z.object({
  prompt: z.string()
    .trim()
    .min(1, 'Prompt cannot be empty')
    .max(400, 'Prompt must be less than 400 characters')
    .refine(
      (val) => !val.toLowerCase().includes('ignore previous'),
      'Invalid prompt content'
    ),
  style: z.enum(['3d', '2d', 'realistic', 'cartoon'])
});

const ImageGenerator = () => {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<Style>("realistic");
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const { credits, refreshCredits } = useCredits();
  const { isPremium } = useSubscription('image');

  useEffect(() => {
    // Check authentication status
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        toast.error('Please log in to generate images');
        navigate('/auth');
      }
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/auth');
      }
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleGenerate = async () => {
    try {
      // Validate input before making API call
      promptSchema.parse({ prompt, style });
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
        toast.error(err.errors[0].message);
        return;
      }
    }

    if (!user) {
      toast.error('Please log in to generate images');
      navigate('/auth');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setImageUrls([]);

    try {
      // Generate 4 different variations with authentication
      const variations = [
        `${prompt.trim()}, high quality, detailed`,
        `${prompt.trim()}, artistic style, vibrant colors`,
        `${prompt.trim()}, professional photography, 4k`,
        `${prompt.trim()}, creative composition, stunning`
      ];

      const generatedUrls: string[] = [];

      for (const variation of variations) {
        const { data, error: functionError } = await supabase.functions.invoke('generate-image', {
          body: { prompt: variation, style }
        });

        if (functionError) {
          // Handle specific error cases
          if (functionError.message.includes('No credits') || functionError.message.includes('credits available')) {
            setError('No credits available. Please subscribe to continue.');
            toast.error('No credits available. Please subscribe to continue.');
            break;
          }
          throw functionError;
        }
        
        if (data?.image) {
          generatedUrls.push(data.image);
        }
      }

      if (generatedUrls.length === 0) {
        throw new Error('No images were generated');
      }

      setImageUrls(generatedUrls);
      toast.success(`Generated ${generatedUrls.length} images successfully!`);
      await refreshCredits(); // Refresh credits display
    } catch (err: any) {
      console.error('Generation error:', err);
      const errorMsg = err.message || 'Failed to generate images';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="fixed top-0 w-full z-50 glass-card border-0 border-b border-white/10">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-foreground hover:text-primary">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-xl font-display font-bold gradient-text">Text to Image</h1>
          <div className="flex items-center gap-2 px-4 py-2 glass-card rounded-full">
            <Coins className="w-5 h-5 text-accent" />
            <span className="font-medium">{isPremium ? '∞' : credits ?? '...'}</span>
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-6">
        <div className="container mx-auto max-w-4xl">
          {!isPremium && (
            <div className="mb-4 glass-card p-4 rounded-lg border border-primary/30">
              <p className="text-center text-sm">
                <span className="text-muted-foreground">You have </span>
                <span className="font-bold text-accent">{credits ?? '...'} credits</span>
                <span className="text-muted-foreground"> left. </span>
                <Link to="/#pricing" className="text-primary hover:underline font-medium">
                  Subscribe for unlimited generations
                </Link>
              </p>
            </div>
          )}
          
          <Card className="glass-card p-8 border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center glow-primary">
                <Image className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-display font-bold">Generate Image from Text</h2>
                <p className="text-muted-foreground">Describe what you want to create</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Your Prompt</label>
                <Textarea
                  placeholder="Example: A futuristic city at sunset with flying cars..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-32 bg-background/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Style</label>
                <ToggleGroup type="single" value={style} onValueChange={(v) => v && setStyle(v as Style)}>
                  {styles.map((s) => (
                    <ToggleGroupItem key={s.value} value={s.value} aria-label={s.label}>
                      {s.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!prompt || isGenerating}
                className="w-full bg-gradient-primary hover:scale-105 transition-transform glow-primary"
                size="lg"
              >
                {isGenerating ? "Generating..." : "Generate Image"}
              </Button>

              {error && (
                <div className="glass-card p-4 rounded-lg text-destructive text-sm">{error}</div>
              )}

              {isGenerating && (
                <div className="glass-card p-8 rounded-2xl text-center">
                  <div className="animate-pulse text-muted-foreground">Creating your image...</div>
                </div>
              )}

              {imageUrls.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Generated Variations ({imageUrls.length})</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {imageUrls.map((url, index) => (
                      <div key={index} className="glass-card p-4 rounded-2xl">
                        <img src={url} alt={`Generated ${style} image variation ${index + 1}`} className="w-full rounded-lg" loading="lazy" />
                        <div className="mt-3 flex justify-end">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = `promptverse-${style}-${index + 1}.png`;
                              a.click();
                            }}
                          >
                            <Download className="w-4 h-4" /> Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;
