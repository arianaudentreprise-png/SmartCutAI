import { useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import { Overview } from "./components/dashboard/Overview";
import { ProjectProvider, useProjects } from "./store/ProjectStore";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LandingPage } from "./components/marketing/LandingPage";
import { AnimatePresence, motion } from "motion/react";

function MainContent() {
  const { currentView } = useProjects();
  
  return (
    <AppShell crumbs={[{ label: currentView === "dashboard" ? "Tableau de bord" : currentView, active: true }]}>
      {currentView === "dashboard" ? (
        <Overview />
      ) : (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="size-16 rounded-3xl bg-muted flex items-center justify-center mb-4">
            <span className="text-2xl opacity-50">🚧</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight mb-2">Section: {currentView}</h2>
          <p className="text-muted-foreground max-w-xs font-medium">
            Cette interface est actuellement en cours de développement pour l'expérience SaaS Premium.
          </p>
        </div>
      )}
    </AppShell>
  );
}

export default function App() {
  const [showStudio, setShowStudio] = useState(false);

  return (
    <ProjectProvider>
      <TooltipProvider>
        <AnimatePresence mode="wait">
          {!showStudio ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <LandingPage onStart={() => setShowStudio(true)} />
            </motion.div>
          ) : (
            <motion.div
              key="studio"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <MainContent />
            </motion.div>
          )}
        </AnimatePresence>
        <Toaster richColors position="top-right" />
      </TooltipProvider>
    </ProjectProvider>
  );
}
