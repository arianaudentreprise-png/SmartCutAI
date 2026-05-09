import React from "react";
import { motion } from "motion/react";
import { Zap, ArrowRight, Play, CheckCircle2, Star, Sparkles, Scissors, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LandingPageProps {
  onStart: () => void;
}

export function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground overflow-x-hidden">
      {/* NAV */}
      <nav className="flex items-center justify-between px-6 py-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
           <div className="size-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-lg">
              <Zap className="size-5 fill-current" />
           </div>
           <span className="text-xl font-black tracking-tighter">SmartCut</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
           <a href="#" className="hover:text-primary transition-colors">Features</a>
           <a href="#" className="hover:text-primary transition-colors">Solutions</a>
           <a href="#" className="hover:text-primary transition-colors">Pricing</a>
        </div>
        <Button onClick={onStart} className="rounded-full bg-primary px-6 font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
           Lancer le Studio
        </Button>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-20 pb-32 px-6 overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/5 blur-[120px] rounded-full -z-10" />
        
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/50 border border-border/40 backdrop-blur-sm text-xs font-bold text-primary uppercase tracking-[0.2em]"
          >
            <Sparkles className="size-4 fill-primary/20" />
            Nouveauté : Montage AI v2.4
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] max-w-4xl mx-auto"
          >
            Le futur du montage est <span className="text-primary italic font-serif font-light opacity-80">intelligent.</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-muted-foreground text-xl md:text-2xl max-w-2xl mx-auto font-medium leading-relaxed"
          >
            Transformez vos vidéos brutes en contenus viraux en quelques secondes grâce à notre technologie d'analyse neuronale.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8"
          >
            <Button size="lg" onClick={onStart} className="h-16 px-10 rounded-2xl bg-primary text-lg font-black shadow-2xl shadow-primary/20 group">
               Commencer gratuitement
               <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button size="lg" variant="outline" className="h-16 px-10 rounded-2xl text-lg font-bold border-border/60 hover:bg-muted transition-all">
               Voir la démo
               <Play className="ml-2 size-4 fill-current" />
            </Button>
          </motion.div>
        </div>

        {/* Floating elements for visual interest */}
        <div className="max-w-6xl mx-auto mt-24 relative">
           <motion.div
             initial={{ opacity: 0, y: 100 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.5, duration: 1 }}
             className="relative aspect-video rounded-[3rem] bg-card border border-border/40 shadow-2xl overflow-hidden group"
           >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="size-24 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center border border-white/20 shadow-2xl group-hover:scale-110 transition-transform cursor-pointer">
                    <Play className="size-8 text-white fill-white" />
                 </div>
              </div>
              
              {/* Overlay Tags */}
              <div className="absolute top-8 left-8 flex flex-col gap-3">
                 <div className="px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-3 animate-in fade-in slide-in-from-left-4 duration-700 delay-1000">
                    <CheckCircle2 className="size-4 text-primary" />
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">Silences Supprimés</span>
                 </div>
                 <div className="px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-3 animate-in fade-in slide-in-from-left-4 duration-700 delay-1200">
                    <Sparkles className="size-4 text-amber-500" />
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">Subtitles AI</span>
                 </div>
              </div>
           </motion.div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="py-32 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { 
                title: "Montage Audio Ultra-Précis", 
                desc: "Notre algorithme détecte les hésitations et les blancs pour un rythme parfait.", 
                icon: Scissors,
                color: "bg-blue-500/10 text-blue-500"
              },
              { 
                title: "Optimisé pour le Social", 
                desc: "Formats Reels, TikTok et Shorts prêts en un clic avec templates premium.", 
                icon: Zap,
                color: "bg-primary/10 text-primary"
              },
              { 
                title: "Gain de temps massif", 
                desc: "Réduisez votre temps de montage de 80% sans sacrifier la qualité.", 
                icon: Clock,
                color: "bg-emerald-500/10 text-emerald-500"
              },
            ].map((feature, i) => (
              <div key={i} className="space-y-6 group">
                <div className={`size-16 rounded-[2rem] flex items-center justify-center ${feature.color} group-hover:scale-110 transition-transform duration-500`}>
                   <feature.icon className="size-8" />
                </div>
                <div className="space-y-2">
                   <h3 className="text-2xl font-bold tracking-tight">{feature.title}</h3>
                   <p className="text-muted-foreground font-medium leading-relaxed">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section className="py-24 border-y border-border/40">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-12">
           <div className="space-y-2">
              <h4 className="text-4xl font-extrabold tracking-tighter italic font-serif">Rejoint par +10k</h4>
              <p className="text-muted-foreground font-medium">créateurs de contenu à travers le monde.</p>
           </div>
           <div className="flex flex-wrap items-center gap-x-12 gap-y-6 opacity-40">
              <span className="text-2xl font-black italic">LINEAR</span>
              <span className="text-2xl font-black tracking-widest">VERCEL</span>
              <span className="text-2xl font-black">NOTION</span>
              <span className="text-2xl font-black underline underline-offset-8 uppercase">Stripe</span>
           </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-20 px-6 max-w-7xl mx-auto border-t border-border/20 mt-20">
         <div className="flex flex-col md:flex-row justify-between gap-12">
            <div className="space-y-4">
               <div className="flex items-center gap-2">
                  <div className="size-6 rounded bg-primary flex items-center justify-center text-primary-foreground">
                     <Zap className="size-4" />
                  </div>
                  <span className="font-black tracking-tighter">SmartCut</span>
               </div>
               <p className="text-sm text-muted-foreground max-w-xs">
                  Redéfinir le montage vidéo grâce à l'intelligence artificielle générative.
               </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-12">
               <div className="space-y-4">
                  <h5 className="text-[10px] font-black uppercase tracking-widest">Produit</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground font-medium">
                     <li><a href="#" className="hover:text-primary">Fonctionnalités</a></li>
                     <li><a href="#" className="hover:text-primary">Tarifs</a></li>
                     <li><a href="#" className="hover:text-primary">API</a></li>
                  </ul>
               </div>
               <div className="space-y-4">
                  <h5 className="text-[10px] font-black uppercase tracking-widest">Compagnie</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground font-medium">
                     <li><a href="#" className="hover:text-primary">À propos</a></li>
                     <li><a href="#" className="hover:text-primary">Blog</a></li>
                     <li><a href="#" className="hover:text-primary">Carrières</a></li>
                  </ul>
               </div>
               <div className="space-y-4">
                  <h5 className="text-[10px] font-black uppercase tracking-widest">Légal</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground font-medium">
                     <li><a href="#" className="hover:text-primary">Confidentialité</a></li>
                     <li><a href="#" className="hover:text-primary">Cookies</a></li>
                  </ul>
               </div>
            </div>
         </div>
         <div className="pt-20 text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center">
            © 2024 SmartCut Studio. Tous droits réservés.
         </div>
      </footer>
    </div>
  );
}
