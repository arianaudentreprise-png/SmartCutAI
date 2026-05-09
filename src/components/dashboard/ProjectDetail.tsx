import React from "react";
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  Scissors, 
  Sparkles, 
  Clock, 
  Play, 
  Settings2,
  Trash2,
  CheckCircle2,
  FileType,
  FileVideo
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useProjects } from "@/store/ProjectStore";

export function ProjectDetail() {
  const { activeProject, setActiveProject } = useProjects();

  if (!activeProject) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* HEADER */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setActiveProject(null)}
            className="rounded-xl hover:bg-muted"
          >
            <ArrowLeft className="size-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
              {activeProject.name}
              <CheckCircle2 className="size-5 text-emerald-500" />
            </h1>
            <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium uppercase tracking-widest">
               <span className="flex items-center gap-1.5"><Clock className="size-3" /> 2:45</span>
               <Separator orientation="vertical" className="h-3" />
               <span className="flex items-center gap-1.5"><Scissors className="size-3" /> {activeProject.cutsCount} coupes AI</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl gap-2 font-bold h-11 border-border/40">
            <Share2 className="size-4" />
            Partager
          </Button>
          <Button className="rounded-xl gap-2 font-bold h-11 shadow-lg shadow-primary/20">
            <Download className="size-4" />
            Exporter (4K)
          </Button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* PLAYER AREA */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="aspect-video bg-black rounded-[2rem] overflow-hidden relative group border-none shadow-2xl">
             {activeProject.previewUrl ? (
                <video 
                  src={activeProject.previewUrl} 
                  className="w-full h-full object-contain"
                  controls
                />
             ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white/40 gap-4">
                   <FileVideo className="size-16 opacity-20" />
                   <p className="font-bold text-sm uppercase tracking-widest">Aperçu non disponible</p>
                </div>
             )}
          </Card>

          {/* TIMELINE PREVIEW */}
          <Card className="rounded-[2rem] border-border/40 glass p-6">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                   <Scissors className="size-4 text-primary" />
                   Timeline Automatique
                </h3>
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 py-1 px-3 rounded-full text-[10px] font-bold">
                   Précision 99.8%
                </Badge>
             </div>
             
             <div className="h-24 bg-muted/40 rounded-2xl relative overflow-hidden flex items-center px-4 gap-1">
                {[...Array(20)].map((_, i) => (
                   <div 
                     key={i} 
                     className={cn(
                       "flex-1 rounded-full bg-primary/20",
                       i % 3 === 0 ? "h-12 opacity-60" : "h-8 opacity-30",
                       i > 5 && i < 12 ? "bg-primary h-16 opacity-100" : ""
                     )} 
                   />
                ))}
                <div className="absolute left-1/3 top-0 bottom-0 w-0.5 bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)] z-10" />
             </div>
             
             <div className="flex justify-between mt-4">
                <div className="flex gap-2">
                   <Button variant="outline" size="sm" className="h-8 text-[10px] uppercase font-bold rounded-lg border-border/40">
                      Snap Cuts
                   </Button>
                   <Button variant="outline" size="sm" className="h-8 text-[10px] uppercase font-bold rounded-lg border-border/40">
                      Sync Audio
                   </Button>
                </div>
                <Button size="sm" variant="ghost" className="h-8 text-[10px] uppercase font-bold text-muted-foreground">
                   Zoom Timeline
                </Button>
             </div>
          </Card>
        </div>

        {/* SIDEBAR TOOLS */}
        <aside className="space-y-6">
           <Card className="rounded-[2.5rem] border-border/40 shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 p-6 border-b border-border/40">
                 <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" />
                    Outils Premium
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                 {[
                   { label: "Sous-titres AI", icon: Sparkles, active: true },
                   { label: "Format Reel (9:16)", icon: Settings2, active: false },
                   { label: "Color Grading", icon: Sparkles, active: true },
                   { label: "Music Sync", icon: Play, active: false },
                 ].map((tool, i) => (
                   <div key={i} className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-colors group cursor-pointer border border-transparent hover:border-border/40">
                      <div className="flex items-center gap-3">
                         <div className="size-8 rounded-xl bg-background border border-border/40 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                            <tool.icon className="size-4" />
                         </div>
                         <span className="text-xs font-bold">{tool.label}</span>
                      </div>
                      <Badge variant={tool.active ? "default" : "outline"} className="text-[9px] uppercase tracking-tighter">
                         {tool.active ? "Actif" : "Config"}
                      </Badge>
                   </div>
                 ))}
              </CardContent>
           </Card>

           <Card className="rounded-[2.5rem] border-border/40 shadow-sm p-6 space-y-4">
              <div className="space-y-1">
                 <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">Exportation</h4>
                 <div className="flex items-center gap-2 text-sm font-bold">
                    <FileType className="size-4 text-primary" />
                    Format: MP4 (H.264)
                 </div>
              </div>
              <Separator />
              <div className="space-y-1">
                 <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">Qualité</h4>
                 <div className="flex items-center gap-2 text-sm font-bold">
                    <Sparkles className="size-4 text-amber-500" />
                    AI Upscaling: 4K Ultra HD
                 </div>
              </div>
              <Button variant="ghost" className="w-full rounded-xl text-xs font-bold gap-2 text-destructive hover:bg-destructive/10">
                 <Trash2 className="size-4" />
                 Supprimer le projet
              </Button>
           </Card>
        </aside>
      </div>
    </div>
  );
}
