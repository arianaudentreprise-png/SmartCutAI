import { VideoProject, VideoStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { 
  Video, 
  CheckCircle2, 
  Clock, 
  MoreHorizontal, 
  Scissors,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

interface ProjectListProps {
  projects: VideoProject[];
  isLoading: boolean;
}

export default function ProjectList({ projects, isLoading }: ProjectListProps) {
  if (isLoading) {
    return (
      <div className="space-y-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between p-3 border-b border-border/50 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-secondary rounded" />
              <div className="space-y-2">
                <div className="w-32 h-3 bg-secondary rounded" />
                <div className="w-16 h-2 bg-secondary/50 rounded" />
              </div>
            </div>
            <div className="w-12 h-4 bg-secondary rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-4 py-2 border-b">
        <div className="flex items-center gap-10">
          <span className="w-64">Projet</span>
          <span className="hidden md:block">Statut</span>
        </div>
        <span className="hidden sm:block">Créé le</span>
      </div>

      <div className="divide-y divide-border/40">
        <AnimatePresence mode="popLayout">
          {projects.map((project, index) => (
            <motion.div
              layout
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group flex items-center justify-between p-3 hover:bg-secondary/30 transition-all cursor-pointer rounded-lg mx-1"
              id={`project-${project.id}`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className={cn(
                  "w-10 h-10 rounded-md flex items-center justify-center border transition-colors",
                  project.status === VideoStatus.COMPLETED 
                    ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-600" 
                    : "bg-secondary/50 border-border/50 text-muted-foreground group-hover:border-primary/20"
                )}>
                  {project.status === VideoStatus.PROCESSING ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    >
                      <Scissors className="w-4 h-4" />
                    </motion.div>
                  ) : (
                    <Video className="w-4 h-4" />
                  )}
                </div>
                
                <div className="min-w-0">
                  <h3 className="text-sm font-medium tracking-tight truncate group-hover:text-primary transition-colors">
                    {project.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    {project.status === VideoStatus.COMPLETED && (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
                        <CheckCircle2 className="w-3 h-3" /> Prêt
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {project.duration ? `${Math.floor(project.duration / 60)}m ${Math.floor(project.duration % 60)}s` : '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="hidden md:block">
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "text-[10px] py-0 px-2 font-semibold uppercase tracking-widest border-none h-5",
                      project.status === VideoStatus.PROCESSING && "bg-blue-500/5 text-blue-600 animate-pulse",
                      project.status === VideoStatus.COMPLETED && "bg-emerald-500/5 text-emerald-600",
                      project.status === VideoStatus.IDLE && "bg-secondary text-muted-foreground"
                    )}
                  >
                    {project.status === VideoStatus.PROCESSING ? (
                      <span className="flex items-center gap-1.5 italic">
                        <Sparkles className="w-2.5 h-2.5" /> Intelligence...
                      </span>
                    ) : (
                      project.status
                    )}
                  </Badge>
                </div>
                
                <div className="hidden sm:flex items-center gap-8">
                  <span className="text-[10px] text-muted-foreground font-medium">
                    {new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(project.createdAt)}
                  </span>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 hover:bg-secondary rounded-md" title="Ouvrir">
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    <button className="p-1.5 hover:bg-secondary rounded-md">
                      <MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {!isLoading && projects.length === 0 && (
        <div className="text-center py-20 bg-secondary/5 rounded-lg border border-dashed mt-4">
          <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <Video className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="text-sm font-semibold">Aucun projet trouvé</h3>
          <p className="text-xs text-muted-foreground mt-1">Commencez par uploader votre première vidéo.</p>
        </div>
      )}
    </div>
  );
}
