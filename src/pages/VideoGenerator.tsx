import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Video, Coins } from "lucide-react";
import { Link } from "react-router-dom";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { supabase } from "@/integrations/supabase/client";
import { useCredits } from "@/hooks/useCredits";
import { useSubscription } from "@/hooks/useSubscription";

const styles = [
  { value: "3d", label: "3D" },
  { value: "2d", label: "2D" },
  { value: "realistic", label: "Realistic" },
  { value: "cartoon", label: "Cartoon" },
] as const;

type Style = typeof styles[number]["value"];

const VideoGenerator = () => {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<Style>("realistic");
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [maxDuration, setMaxDuration] = useState<number>(10);
  const { credits, refreshCredits } = useCredits();
  const { isPremium } = useSubscription('video');

  async function createVideoFromImage(imageSrc: string, duration: number) {
    return new Promise<string>(async (resolve, reject) => {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = async () => {
          const width = 768;
          const height = 432; // 16:9
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return reject(new Error("Canvas not supported"));

          const stream = canvas.captureStream(30);
          const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9" });
          const chunks: BlobPart[] = [];
          recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
          recorder.onstop = () => {
            const blob = new Blob(chunks, { type: "video/webm" });
            resolve(URL.createObjectURL(blob));
          };

          recorder.start();

          const totalFrames = duration * 30;
          let frame = 0;

          const draw = () => {
            const progress = frame / totalFrames; // 0..1
            // Enhanced motion with multiple effects
            const easeProgress = progress < 0.5 
              ? 2 * progress * progress 
              : 1 - Math.pow(-2 * progress + 2, 2) / 2; // ease-in-out
            
            // Dynamic zoom with variation
            const scale = 1 + easeProgress * 0.2 + Math.sin(progress * Math.PI * 2) * 0.05;
            
            // Complex pan with multiple frequencies
            const panX = Math.sin(progress * Math.PI * 2) * 25 + Math.cos(progress * Math.PI * 4) * 10;
            const panY = Math.cos(progress * Math.PI) * 15 + Math.sin(progress * Math.PI * 3) * 8;
            
            // Rotation effect (subtle)
            const rotation = Math.sin(progress * Math.PI) * 0.02;
            
            const x = width / 2;
            const y = height / 2;

            ctx.clearRect(0, 0, width, height);
            ctx.save();
            
            // Apply transformations
            ctx.translate(x + panX, y + panY);
            ctx.rotate(rotation);
            ctx.scale(scale, scale);
            
            // Draw image centered
            const ratio = Math.max(width / img.width, height / img.height);
            const dw = img.width * ratio;
            const dh = img.height * ratio;
            ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
            
            ctx.restore();

            frame++;
            if (frame <= totalFrames) {
              requestAnimationFrame(draw);
            } else {
              setTimeout(() => recorder.stop(), 200);
            }
          };

          draw();
        };
        img.onerror = () => reject(new Error("Failed to load generated frame"));
        img.src = imageSrc;
      } catch (e) {
        reject(e);
      }
    });
  }

  const handleGenerate = async () => {
    const clean = prompt.trim();
    if (!clean) return;
    
    setIsGenerating(true);
    setError(null);
    setVideoUrl(null);
    
    try {
      // Call server-side video generation with validation
      const { data, error } = await supabase.functions.invoke("generate-video", {
        body: { prompt: clean.slice(0, 400), style },
      });
      
      if (error) {
        if (error.message?.includes('No credits')) {
          setError('No credits available. Please subscribe to continue.');
        } else {
          setError(error.message || 'Failed to generate video');
        }
        return;
      }
      
      if (!data?.image || !data?.maxDuration) {
        throw new Error("Invalid response from server");
      }

      // Server validated the subscription and returned the max duration
      setMaxDuration(data.maxDuration);
      const frameUrl = data.image;
      
      // Create video from the image using server-validated duration
      const url = await createVideoFromImage(frameUrl, data.maxDuration);
      setVideoUrl(url);
      await refreshCredits();
    } catch (e: any) {
      setError(e?.message || "Failed to generate video");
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
          <h1 className="text-xl font-display font-bold gradient-text">Text to Video</h1>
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
                  Subscribe for 20s videos
                </Link>
              </p>
            </div>
          )}
          
          <Card className="glass-card p-8 border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center glow-accent">
                <Video className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-display font-bold">Generate Video from Text</h2>
                <p className="text-muted-foreground">Describe the video you want to create</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="text-sm text-muted-foreground">
                Length: <span className="font-medium text-foreground">{maxDuration}s</span> {isPremium ? "(Premium)" : "(Free)"}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Your Prompt</label>
                <Textarea
                  placeholder="Example: A drone flying over a beautiful beach at sunrise..."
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
                className="w-full bg-gradient-to-br from-secondary to-accent hover:scale-105 transition-transform"
                size="lg"
              >
                {isGenerating ? "Generating..." : "Generate Video"}
              </Button>

              {error && (
                <div className="glass-card p-4 rounded-lg text-destructive text-sm">{error}</div>
              )}

              {isGenerating && (
                <div className="glass-card p-8 rounded-2xl text-center">
                  <div className="animate-pulse text-muted-foreground">Creating your video...</div>
                </div>
              )}

              {videoUrl && (
                <div className="glass-card p-6 rounded-2xl">
                  <video
                    className="w-full rounded-lg"
                    src={videoUrl}
                    controls
                    playsInline
                  />
                  <div className="mt-4 flex justify-end">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        const a = document.createElement("a");
                        a.href = videoUrl;
                        a.download = `promptverse-${style}-${maxDuration}s.webm`;
                        a.click();
                      }}
                    >
                      Download
                    </Button>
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

export default VideoGenerator;
