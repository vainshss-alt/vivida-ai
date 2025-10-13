import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Mic, Play } from "lucide-react";
import { Link } from "react-router-dom";

const TextToSpeech = () => {
  const [text, setText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    // TODO: Implement text-to-speech generation
    setTimeout(() => setIsGenerating(false), 2000);
  };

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
          <Card className="glass-card p-8 border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent to-primary flex items-center justify-center glow-secondary">
                <Mic className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-display font-bold">Convert Text to Speech</h2>
                <p className="text-muted-foreground">Enter text to convert to voice</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Your Text</label>
                <Textarea
                  placeholder="Example: Welcome to PromptVerse, where your ideas come to life..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="min-h-32 bg-background/50"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!text || isGenerating}
                className="w-full bg-gradient-to-br from-accent to-primary hover:scale-105 transition-transform"
                size="lg"
              >
                {isGenerating ? "Generating..." : "Generate Speech"}
              </Button>

              {isGenerating && (
                <div className="glass-card p-8 rounded-2xl text-center">
                  <div className="animate-pulse text-muted-foreground">Creating your audio...</div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TextToSpeech;
