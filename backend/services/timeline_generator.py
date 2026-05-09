import logging
from typing import List, Dict, Any

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SmartCut.TimelineGenerator")

class TimelineGenerator:
    """
    Transforme les points de coupe en une timeline de segments à conserver.
    Génère les paramètres pour le moteur de rendu FFmpeg.
    """

    def __init__(self, min_segment_duration: float = 0.6, padding: float = 0.1):
        """
        Args:
            min_segment_duration: Durée minimale d'un clip (évite les cuts trop rapides).
            padding: Temps de respiration ajouté avant/après chaque coupe (fluidité).
        """
        self.min_segment_duration = min_segment_duration
        self.padding = padding

    def get_keep_segments(self, total_duration: float, cuts: List[Dict[str, float]]) -> List[Dict[str, float]]:
        """
        Calcule les segments de vidéo à CONSERVER.
        """
        if not cuts:
            return [{"start": 0.0, "end": total_duration, "duration": total_duration}]

        # 1. Inversion des cuts pour trouver les zones de parole
        speech_segments = []
        last_end = 0.0
        
        # On trie les silences
        sorted_cuts = sorted(cuts, key=lambda x: x["start"])
        
        for cut in sorted_cuts:
            if cut["start"] > last_end:
                speech_segments.append({
                    "start": last_end,
                    "end": cut["start"],
                    "duration": cut["start"] - last_end
                })
            last_end = cut["end"]
            
        if last_end < total_duration:
            speech_segments.append({
                "start": last_end,
                "end": total_duration,
                "duration": total_duration - last_end
            })

        # 2. Optimisation "Human Fluidity"
        # On fusionne les segments trop proches pour éviter les jumpcuts irritants
        optimized = []
        for seg in speech_segments:
            if not optimized:
                optimized.append(seg)
                continue
            
            # Si le segment actuel est trop court ou très proche du précédent
            gap = seg["start"] - optimized[-1]["end"]
            if seg["duration"] < self.min_segment_duration or gap < 0.2:
                # On fusionne
                optimized[-1]["end"] = seg["end"]
                optimized[-1]["duration"] = optimized[-1]["end"] - optimized[-1]["start"]
            else:
                optimized.append(seg)

        return [
            {k: round(v, 3) for k, v in seg.items()} 
            for seg in optimized
        ]

    def generate_ffmpeg_filter(self, keep_segments: List[Dict[str, float]]) -> str:
        """
        Génère la chaîne de filtre complexe FFmpeg pour réaliser les coupes sans ré-encodage complet
        si possible, ou via filtre de concaténation.
        
        Note: Cette approche utilise le filtre 'select' et 'aselect' pour une précision à la frame.
        """
        if not keep_segments:
            return ""

        video_filters = []
        audio_filters = []
        
        for i, seg in enumerate(keep_segments):
            start = seg["start"]
            end = seg["end"]
            video_filters.append(f"between(t,{start},{end})")
            audio_filters.append(f"between(t,{start},{end})")

        v_filter = f"select='{'+'.join(video_filters)}',setpts=N/FRAME_RATE/TB"
        a_filter = f"aselect='{'+'.join(audio_filters)}',asetpts=N/SR/TB"
        
        return f"[0:v]{v_filter}[v];[0:a]{a_filter}[a]"

# Exemple d'usage :
# generator = TimelineGenerator()
# keep = generator.get_keep_segments(60.0, cuts_from_detector)
# filter_str = generator.generate_ffmpeg_filter(keep)
# command = ["ffmpeg", "-i", "input.mp4", "-filter_complex", filter_str, "-map", "[v]", "-map", "[a]", "output.mp4"]
