import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Moon, Brain, Activity, CheckCircle2 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-background">
      {/* Left Panel - Branding */}
      <div className="lg:w-1/2 relative bg-primary/5 flex flex-col justify-between p-8 lg:p-12 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent opacity-50" />
        <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent opacity-50" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/25">
              <Moon className="w-6 h-6 fill-current" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-foreground">SleepAI</span>
          </div>

          <h1 className="font-display font-bold text-4xl lg:text-5xl tracking-tight leading-[1.1] mb-6 text-foreground">
            Automated Sleep Stage Classification & Diagnostics
          </h1>
          <p className="text-lg lg:text-xl text-muted-foreground max-w-lg leading-relaxed">
            Upload EEG/EOG recordings and get instant, AI-powered hypnogram analysis. Accelerate your research and clinical workflows.
          </p>
        </div>

        <div className="relative z-10 mt-12 space-y-4 lg:space-y-6">
          <FeatureCard 
            icon={Brain}
            title="Deep Learning Analysis"
            description="State-of-the-art neural networks for precise stage detection."
          />
          <FeatureCard 
            icon={Activity}
            title="Instant Hypnograms"
            description="Visualize sleep architecture in seconds, not hours."
          />
        </div>

        <div className="relative z-10 mt-12 text-sm text-muted-foreground">
          © 2024 SleepAI Diagnostics. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Login */}
      <div className="lg:w-1/2 flex items-center justify-center p-8 bg-card">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-display font-bold text-3xl">Welcome Back</h2>
            <p className="text-muted-foreground">Sign in to access your dashboard</p>
          </div>

          <div className="space-y-4">
            <Button 
              className="w-full h-12 text-base shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all" 
              size="lg"
              onClick={() => window.location.href = "/api/login"}
            >
              Sign In with Replit
            </Button>
            
            <p className="text-center text-sm text-muted-foreground">
              Secure authentication powered by Replit
            </p>
          </div>

          <div className="pt-8 border-t">
            <div className="grid grid-cols-2 gap-4 text-center">
               <div className="p-4 rounded-2xl bg-muted/30">
                 <div className="text-3xl font-bold text-primary mb-1">98%</div>
                 <div className="text-xs text-muted-foreground uppercase font-medium tracking-wide">Accuracy</div>
               </div>
               <div className="p-4 rounded-2xl bg-muted/30">
                 <div className="text-3xl font-bold text-primary mb-1">24/7</div>
                 <div className="text-xs text-muted-foreground uppercase font-medium tracking-wide">Availability</div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl bg-white/50 backdrop-blur-sm border border-white/20 shadow-sm">
      <div className="p-2 rounded-lg bg-primary/10 text-primary mt-1">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
