import { useState, useEffect } from "react";
import { VideoProject, VideoStatus } from "@/types";
import { supabase } from "@/lib/supabase";

export function useProjects() {
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        
        // Formater les données pour correspondre à nos types frontend
        const formattedData: VideoProject[] = (data || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          status: p.status as VideoStatus,
          originalUrl: p.original_url,
          processedUrl: p.processed_url,
          duration: p.duration,
          createdAt: new Date(p.created_at),
          updatedAt: new Date(p.updated_at)
        }));
        
        setProjects(formattedData);
      } catch (err) {
        console.error("Supabase error:", err);
        setError(err instanceof Error ? err.message : "Une erreur est survenue");
      } finally {
        setIsLoading(false);
      }
    }

    fetchProjects();
    
    // Optionnel: Ajouter un listener temps réel
    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        fetchProjects();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { projects, isLoading, error };
}
