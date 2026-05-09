import React, { createContext, useContext, useState, ReactNode } from "react";

export type ProjectStatus = "idle" | "uploading" | "processing" | "completed" | "error";

interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  progress: number;
  previewUrl?: string;
  srtUrl?: string;
  duration?: number;
  cutsCount?: number;
}

interface ProjectContextType {
  projects: Project[];
  activeProject: Project | null;
  currentView: string;
  addProject: (file: File) => void;
  updateProjectProgress: (id: string, progress: number, status: ProjectStatus) => void;
  setActiveProject: (project: Project | null) => void;
  setCurrentView: (view: string) => void;
  cancelProject: (id: string) => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([
    {
      id: "demo-1",
      name: "Podcast_Interview_Final.mp4",
      status: "completed",
      progress: 100,
      previewUrl: "#",
      duration: 124.5,
      cutsCount: 42
    }
  ]);

  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [currentView, setCurrentView] = useState("dashboard");

  const addProject = (file: File) => {
    const newProject: Project = {
      id: Math.random().toString(36).substring(7),
      name: file.name,
      status: "uploading",
      progress: 0,
    };
    setProjects((prev) => [newProject, ...prev]);
    setActiveProject(newProject);
    setCurrentView("dashboard");
    
    // Simulate upload/processing pipeline
    simulatePipeline(newProject.id);
  };

  const cancelProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (activeProject?.id === id) {
      setActiveProject(null);
    }
  };

  const simulatePipeline = (id: string) => {
    let prog = 0;
    const interval = setInterval(() => {
      prog += Math.floor(Math.random() * 20) + 10; // Faster simulation
      if (prog >= 100) {
        clearInterval(interval);
        const finalCuts = Math.floor(Math.random() * 50) + 10;
        const finalDuration = Math.floor(Math.random() * 300) + 60;
        
        setProjects((prev) =>
          prev.map((p) => 
            p.id === id 
              ? { 
                  ...p, 
                  progress: 100, 
                  status: "completed",
                  cutsCount: finalCuts,
                  duration: finalDuration,
                  previewUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" 
                } 
              : p
          )
        );
        
        // Update active project if it's the one that finished
        setActiveProject((prev) => 
          prev?.id === id 
            ? { 
                ...prev, 
                progress: 100, 
                status: "completed",
                cutsCount: finalCuts,
                duration: finalDuration,
                previewUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
              } 
            : prev
        );
      } else if (prog > 20) {
        updateProjectProgress(id, prog, "processing");
      } else {
        updateProjectProgress(id, prog, "uploading");
      }
    }, 800);
  };

  const updateProjectProgress = (id: string, progress: number, status: ProjectStatus) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, progress, status } : p))
    );
    if (activeProject?.id === id) {
      setActiveProject((prev) => prev ? { ...prev, progress, status } : null);
    }
  };

  return (
    <ProjectContext.Provider value={{ 
      projects, 
      activeProject, 
      currentView, 
      addProject, 
      updateProjectProgress, 
      setActiveProject,
      setCurrentView,
      cancelProject
    }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProjects must be used within a ProjectProvider");
  }
  return context;
}
