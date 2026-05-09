import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, X, FileVideo, CheckCircle2, AlertCircle, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface VideoUploadProps {
  onUpload: (file: File) => void;
  onCancel?: () => void;
  isUploading?: boolean;
  progress?: number;
  error?: string | null;
}

export function VideoUpload({ onUpload, onCancel, isUploading, progress = 0, error }: VideoUploadProps) {
  const [dragActive, setDragActive] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.startsWith("video/")) {
        setFile(droppedFile);
        onUpload(droppedFile);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      onUpload(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
    if (onCancel) onCancel();
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div
        className={cn(
          "relative group cursor-pointer transition-all duration-300 ease-in-out",
          "border-2 border-dashed rounded-3xl p-8 lg:p-12",
          "flex flex-col items-center justify-center gap-6",
          dragActive ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50 hover:bg-accent/30",
          file ? "border-solid border-primary/20 bg-primary/5" : ""
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={handleChange}
        />

        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center text-center gap-4"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Upload className="size-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold tracking-tight">Déposez votre vidéo</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  Format MP4, MOV ou AVI (Max 500MB). <br />
                  SmartCut détectera automatiquement les silences.
                </p>
              </div>
              <Button variant="outline" className="mt-2 rounded-full px-8 border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all">
                Sélectionner un fichier
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="file"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col items-center gap-6"
            >
              <div className="relative">
                <div className="p-4 rounded-3xl bg-primary text-primary-foreground shadow-xl shadow-primary/20">
                  <FileVideo className="size-10" />
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); clearFile(); }}
                  className="absolute -top-2 -right-2 p-1.5 rounded-full bg-background border border-border shadow-md hover:bg-destructive hover:text-destructive-foreground transition-all z-20 group/cancel"
                  title="Annuler"
                >
                  <X className="size-4 group-hover:rotate-90 transition-transform" />
                </button>
              </div>
              
              <div className="text-center space-y-1">
                <p className="font-bold text-lg truncate max-w-md">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / (1024 * 1024)).toFixed(2)} MB • Prêt pour l'analyse</p>
              </div>

              {isUploading && (
                <div className="w-full space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    <span className="flex items-center gap-2">
                       <Loader2 className="size-3 animate-spin" />
                       Upload & Analyse en cours
                    </span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-1.5" />
                </div>
              )}

              {!isUploading && !error && (
                 <Button className="w-full rounded-2xl py-6 text-lg font-bold shadow-lg shadow-primary/25 gap-2 group">
                   <Sparkles className="size-5 group-hover:animate-pulse" />
                   Générer SmartCut
                 </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-destructive font-semibold text-sm bg-destructive/10 px-4 py-2 rounded-full border border-destructive/20"
          >
            <AlertCircle className="size-4" />
            {error}
          </motion.div>
        )}
      </div>

      <p className="text-center text-[10px] text-muted-foreground font-medium uppercase tracking-[0.2em]">
        Propulsé par Whisper Large v3 & Magic Engine
      </p>
    </div>
  );
}
