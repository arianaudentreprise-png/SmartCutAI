import { VideoProject, VideoStatus } from "@/types";
import { EventEmitter } from "events";

// Un simple "Job Queue" en mémoire pour la démo
// Dans une vraie app SaaS, on utiliserait BullMQ + Redis
class JobQueue extends EventEmitter {
  async addJob(projectId: string, type: 'silence_removal' | 'subtitles' | 'vertical_export') {
    console.log(`[JobQueue] New job added: ${type} for ${projectId}`);
    
    // Simuler le processus asynchrone
    setTimeout(async () => {
      this.emit('progress', { projectId, status: VideoStatus.PROCESSING, progress: 30 });
      
      setTimeout(async () => {
        this.emit('progress', { projectId, status: VideoStatus.PROCESSING, progress: 60 });
        
        setTimeout(async () => {
          this.emit('completed', { projectId, status: VideoStatus.COMPLETED });
        }, 3000);
      }, 3000);
    }, 2000);
  }
}

export const jobQueue = new JobQueue();

export const VideoService = {
  async createProject(name: string): Promise<VideoProject> {
    // Simuler une insertion DB
    const id = Math.random().toString(36).substring(7);
    const project: VideoProject = {
      id,
      name,
      status: VideoStatus.IDLE,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log(`[VideoService] Project created: ${id}`);
    return project;
  },

  async startProcessing(projectId: string) {
    await jobQueue.addJob(projectId, 'silence_removal');
    return { message: "Traitement lancé" };
  }
};
