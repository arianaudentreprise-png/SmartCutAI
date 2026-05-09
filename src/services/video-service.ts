import { VideoProject, VideoStatus } from "@/types";
import { supabase } from "@/lib/supabase";

/**
 * Service pour la gestion des vidéos avec Supabase
 */
export const VideoService = {
  getProjects: async (): Promise<VideoProject[]> => {
    const { data, error } = await supabase
      .from('projects')
      .select('*');
    
    if (error) throw error;
    return data.map((p: any) => ({
      id: p.id,
      name: p.name,
      status: p.status as VideoStatus,
      createdAt: new Date(p.created_at),
      updatedAt: new Date(p.updated_at),
    }));
  },

  uploadVideo: async (file: File): Promise<string> => {
    // 1. Upload vers Supabase Storage
    const fileName = `${Date.now()}-${file.name}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('video-uploads')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    // 2. Création de l'entrée dans la database
    const { data: projectData, error: dbError } = await supabase
      .from('projects')
      .insert({
        name: file.name,
        original_url: uploadData.path,
        status: VideoStatus.PROCESSING
      })
      .select()
      .single();

    if (dbError) throw dbError;

    return projectData.id;
  }
};
