import React from "react";
import { useProjects } from "@/store/ProjectStore";
import { VideoUpload } from "@/components/video/VideoUpload";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Play, 
  Clock, 
  Scissors, 
  CheckCircle2, 
  ExternalLink,
  MoreVertical,
  Zap,
  TrendingUp,
  FileVideo,
  Loader2,
  ArrowUpRight,
  Activity,
  Layers,
  Sparkles,
  Search,
  Filter,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";

import { toast } from "sonner";
import { ProjectDetail } from "./ProjectDetail";

export function Overview() {
  const { projects, addProject, cancelProject, activeProject, setActiveProject } = useProjects();

  const activeProcessing = projects.filter(p => p.status === "processing" || p.status === "uploading");
  const completed = projects.filter(p => p.status === "completed");

  // Track completion to show toast
  React.useEffect(() => {
    projects.forEach(p => {
      if (p.status === "completed" && p.progress === 100) {
        // We only want to toast once per project
        const key = `notified-${p.id}`;
        if (!sessionStorage.getItem(key)) {
          toast.success(`Montage terminé : ${p.name}`, {
            description: "Votre vidéo est prête à être exportée.",
            action: {
              label: "Voir",
              onClick: () => setActiveProject(p)
            }
          });
          sessionStorage.setItem(key, "true");
          // Auto-open
          setActiveProject(p);
        }
      }
    });
  }, [projects, setActiveProject]);

  if (activeProject && activeProject.status === "completed") {
    return <ProjectDetail />;
  }

  return (
    <div className="space-y-12 pb-24">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary font-mono text-[10px] tracking-[0.3em] uppercase">
             <Activity className="size-3" />
             Studio Engine Status: Active
          </div>
          <h1 className="text-4xl font-extrabold tracking-tighter text-foreground sm:text-5xl">
            Projets <span className="text-primary/40 italic font-serif font-light">Recent</span>
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Gérez vos montages intelligents et optimisez votre flux de production.
          </p>
        </div>
        <div className="flex items-center gap-3">
           <div className="relative group flex-1 md:w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
             <Input placeholder="Rechercher..." className="pl-10 h-10 rounded-xl border-border/40 focus:ring-1 focus:ring-primary/20 transition-all" />
           </div>
           <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl border-border/40 shadow-sm hover:bg-muted">
             <Filter className="size-4" />
           </Button>
           <Button className="h-10 px-5 rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 gap-2 font-bold group">
             <Plus className="size-4 group-hover:rotate-90 transition-transform" />
             Nouveau
           </Button>
        </div>
      </header>

      {/* QUICK STATS - GRID 1 */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Projets", value: projects.length, icon: Layers, trend: "+2", color: "text-blue-500" },
          { label: "Temps Traité", value: "128m", icon: Clock, trend: "+14m", color: "text-emerald-500" },
          { label: "Coupes AI", value: completed.reduce((acc, p) => acc + (p.cutsCount || 0), 0), icon: Scissors, trend: "+42", color: "text-amber-500" },
          { label: "Success Rate", value: "99.8%", icon: Zap, trend: "+0.2%", color: "text-primary" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="border-border/40 shadow-sm bg-card hover:bg-accent/10 transition-colors">
              <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between space-y-0">
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest leading-none">
                  {stat.label}
                </CardDescription>
                <stat.icon className={`size-4 ${stat.color} opacity-40`} />
              </CardHeader>
              <CardContent className="p-4 pt-2">
                <div className="text-2xl font-black tabular-nums">{stat.value}</div>
                <div className="flex items-center gap-1 mt-1 text-[10px] font-medium text-muted-foreground">
                  <TrendingUp className="size-3 text-emerald-500" />
                  <span className="text-emerald-500 font-bold">{stat.trend}</span> vs hier
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </section>

      {/* MAIN CONTENT AREA - SPLIT LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* CENTER COLUMN: Feed & Upload */}
        <div className="lg:col-span-2 space-y-8">
          <section className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 to-blue-500/10 rounded-[2rem] blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
            <div className="relative border border-border/40 bg-card rounded-[2rem] p-4 lg:p-8 overflow-hidden">
               <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-3">
                    <div className="size-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <Sparkles className="size-5 fill-primary/20" />
                    </div>
                    <div className="space-y-0.5">
                       <h3 className="text-lg font-bold tracking-tight">Analyseur Intelligent</h3>
                       <p className="text-xs text-muted-foreground font-medium">Déposez une vidéo pour commencer l'extraction</p>
                    </div>
                 </div>
                 <div className="hidden sm:block">
                   <Badge variant="outline" className="rounded-full px-3 py-1 bg-muted/50 border-border/40 text-[10px] font-bold uppercase tracking-tighter">
                     Whisper v3 Active
                   </Badge>
                 </div>
               </div>
               
               <VideoUpload 
                 key={activeProcessing.length > 0 ? "uploading" : "idle"}
                 onUpload={addProject} 
                 onCancel={() => activeProcessing[0] && cancelProject(activeProcessing[0].id)}
                 isUploading={activeProcessing.length > 0} 
                 progress={activeProcessing[0]?.progress} 
               />
            </div>
          </section>

          <section className="space-y-4">
             <div className="flex items-center justify-between px-2">
                <h3 className="font-bold text-sm uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                  <Layers className="size-3" />
                  Dernières Vidéos
                </h3>
                <Button variant="link" className="text-xs font-bold text-primary hover:no-underline">Voir tout</Button>
             </div>
             
             <div className="grid grid-cols-1 gap-4">
               {projects.length === 0 ? (
                 <div className="border border-dashed border-border/60 rounded-3xl p-12 text-center space-y-4">
                    <div className="size-16 rounded-3xl bg-muted/50 mx-auto flex items-center justify-center">
                       <FileVideo className="size-8 text-muted-foreground/40" />
                    </div>
                    <div className="space-y-1">
                       <p className="font-bold">Aucun projet trouvé</p>
                       <p className="text-xs text-muted-foreground">Commencez par uploader votre première vidéo pour voir la magie opérer.</p>
                    </div>
                 </div>
               ) : (
                 projects.map((project, idx) => (
                   <motion.div
                     key={project.id}
                     initial={{ opacity: 0, x: -20 }}
                     animate={{ opacity: 1, x: 0 }}
                     transition={{ delay: idx * 0.1 }}
                     onClick={() => project.status === "completed" && setActiveProject(project)}
                   >
                     <div className="group flex items-center gap-4 p-4 rounded-3xl border border-border/40 bg-card hover:bg-accent/10 transition-all hover:scale-[1.01] hover:border-primary/20 cursor-pointer">
                        <div className="size-20 bg-muted rounded-2xl overflow-hidden relative flex-shrink-0">
                           {project.status === "completed" ? (
                             <>
                               <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Play className="size-6 text-white fill-white" />
                               </div>
                               <div className="absolute bottom-1 right-1 px-1 rounded bg-black/60 text-[8px] font-bold text-white tabular-nums">
                                 {project.duration ? `${Math.floor(project.duration / 60)}:${(project.duration % 60).toString().padStart(2, '0')}` : "0:00"}
                               </div>
                             </>
                           ) : (
                             <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm">
                               <Loader2 className="size-5 text-primary animate-spin" />
                             </div>
                           )}
                           <FileVideo className="size-8 text-muted-foreground/20 m-auto mt-6" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                           <div className="flex items-center gap-2 mb-1">
                             <h4 className="text-sm font-bold truncate group-hover:text-primary transition-colors">{project.name}</h4>
                             {project.status === "completed" ? (
                               <CheckCircle2 className="size-3 text-emerald-500 fill-emerald-500/10" />
                             ) : (
                               <Badge variant="secondary" className="text-[8px] h-4 px-1.5 font-black uppercase tracking-widest bg-primary/10 text-primary border-none">
                                 {project.status}
                               </Badge>
                             )}
                           </div>
                           <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-medium uppercase tracking-widest">
                              <span className="flex items-center gap-1">
                                <Clock className="size-3" />
                                Il y a 2h
                              </span>
                              <span className="flex items-center gap-1">
                                <Scissors className="size-3" />
                                {project.cutsCount || 0} coupes
                              </span>
                           </div>
                        </div>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <Button variant="outline" size="sm" className="h-8 rounded-lg text-xs font-bold border-border/40">
                             Modifier
                           </Button>
                           <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg">
                              <MoreVertical className="size-4" />
                           </Button>
                        </div>
                     </div>
                   </motion.div>
                 ))
               )}
             </div>
          </section>
        </div>

        {/* RIGHT COLUMN: RECENT ACTIVITY / INSIGHTS */}
        <aside className="space-y-8">
           <Card className="border-border/40 shadow-sm overflow-hidden rounded-[2rem]">
              <CardHeader className="bg-primary/5 p-6 border-b border-border/40">
                <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
                  <Activity className="size-4 text-primary" />
                  AI Insights
                </CardTitle>
                <CardDescription className="text-xs font-medium">Analyse temps réel de votre flux</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                 {[
                   { title: "Optimisation Audio", desc: "Réduction parasite réussie sur 'Intro.mp4'", time: "À l'instant", icon: Zap, color: "text-primary" },
                   { title: "Silences Détectés", desc: "18 pauses supprimées automatiquement", time: "12m", icon: Scissors, color: "text-amber-500" },
                   { title: "Export Prêt", desc: "Votre vidéo est disponible en 4K", time: "45m", icon: ArrowUpRight, color: "text-emerald-500" },
                 ].map((item, i) => (
                   <div key={i} className="flex gap-4 group cursor-help">
                      <div className={`size-8 rounded-xl bg-muted/50 flex flex-shrink-0 items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}>
                         <item.icon className="size-4" />
                      </div>
                      <div className="space-y-0.5">
                         <div className="flex items-center justify-between w-full">
                           <h4 className="text-[11px] font-bold uppercase tracking-tight">{item.title}</h4>
                           <span className="text-[9px] text-muted-foreground font-mono">{item.time}</span>
                         </div>
                         <p className="text-[11px] leading-relaxed text-muted-foreground/70">{item.desc}</p>
                      </div>
                   </div>
                 ))}
                 
                 <Separator className="bg-border/40" />
                 
                 <div className="pt-2">
                    <Button variant="outline" className="w-full h-10 rounded-xl text-xs font-bold border-primary/20 hover:bg-primary/5 transition-all gap-2">
                       Consulter les rapports
                       <ArrowUpRight className="size-3" />
                    </Button>
                 </div>
              </CardContent>
           </Card>

           <Card className="bg-primary text-primary-foreground border-none shadow-2xl shadow-primary/30 rounded-[2rem] overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                 <Zap className="size-32 rotate-12" />
              </div>
              <CardHeader className="p-8">
                <Badge className="w-fit mb-4 bg-white/20 text-white border-none text-[10px] uppercase font-black tracking-widest">
                   Premium
                </Badge>
                <CardTitle className="text-3xl font-black leading-tight tracking-tighter">
                  Libérez la puissance.
                </CardTitle>
                <CardDescription className="text-primary-foreground/70 font-medium text-sm mt-2">
                  Analytics avancés, rendu cloud prioritaire et support 24/7.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                 <Button className="w-full bg-white text-primary hover:bg-white/90 rounded-xl font-black py-6 h-12 shadow-xl">
                   Passer à Pro
                 </Button>
              </CardContent>
           </Card>
        </aside>
      </div>
    </div>
  );
}
