import React from "react";
import { motion } from "motion/react";
import { Scissors, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimelineSegment {
  start: number;
  end: number;
  type: 'keep' | 'cut';
}

interface InteractiveTimelineProps {
  duration: number;
  segments: TimelineSegment[];
}

export default function InteractiveTimeline({ duration, segments }: InteractiveTimelineProps) {
  return (
    <div className="w-full space-y-4" id="interactive-timeline">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />
          <span className="text-sm font-bold tracking-tight">Timeline SmartCut</span>
        </div>
        <span className="text-[10px] font-mono text-muted-foreground uppercase">{duration.toFixed(2)}s</span>
      </div>

      <div className="relative h-12 bg-secondary/30 rounded-xl border border-border/50 overflow-hidden group">
        <div className="absolute inset-0 flex">
          {segments.map((seg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.02 }}
              style={{ width: `${((seg.end - seg.start) / duration) * 100}%` }}
              className={cn(
                "h-full relative overflow-hidden transition-all",
                seg.type === 'keep' 
                  ? "bg-primary/20 border-x border-primary/10" 
                  : "bg-destructive/10 border-x border-destructive/10"
              )}
            >
              {seg.type === 'cut' && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Scissors className="w-3 h-3 text-destructive/40 rotate-90" />
                </div>
              )}
              {seg.type === 'keep' && (
                <div className="absolute bottom-1 left-2 h-0.5 w-4 bg-primary/40 rounded-full" />
              )}
            </motion.div>
          ))}
        </div>
        
        {/* Playhead Placeholder */}
        <div className="absolute top-0 left-[30%] bottom-0 w-0.5 bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)] z-10" />
      </div>

      <div className="flex items-center gap-6 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary/40" />
          <span className="text-[10px] font-medium text-muted-foreground uppercase">Vidéo conservée</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-destructive/20" />
          <span className="text-[10px] font-medium text-muted-foreground uppercase">Silences supprimés</span>
        </div>
      </div>
    </div>
  );
}
