import subprocess
import os
import logging
import json
from typing import List, Dict, Any
from pathlib import Path

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SmartCut.FFmpegEngine")

class FFmpegEngine:
    """
    Moteur de montage haute performance.
    Optimisé pour : 
    - Synchronisation audio/vidéo stricte
    - Transitions fluides (anti-clic audio)
    - Faible consommation mémoire (traitement par flux)
    """

    def __init__(self, ffmpeg_path: str = "ffmpeg"):
        self.ffmpeg_path = ffmpeg_path

    def _generate_complex_filter(self, keep_segments: List[Dict[str, float]], has_subtitles: bool = False, sub_path: str = "", reframe_vertical: bool = True) -> str:
        """
        Génère une chaîne de filtres complexe avec micro-fondus audio 
        et option de recadrage vertical pour mobile.
        """
        v_clips = []
        a_clips = []
        
        for i, seg in enumerate(keep_segments):
            start = seg["start"]
            end = seg["end"]
            dur = seg["duration"]
            
            # Découpe précise de chaque segment
            v_clips.append(f"[0:v]trim=start={start}:end={end},setpts=PTS-STARTPTS[v{i}_raw];")
            
            # Application du format vertical si demandé (9:16)
            if reframe_vertical:
                # On crée un fond flou + premier plan net
                v_clips.append(
                    f"[v{i}_raw]split=2[bg{i}][fg{i}];"
                    f"[bg{i}]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:10[bg_f{i}];"
                    f"[fg{i}]scale=1080:1920:force_original_aspect_ratio=decrease[fg_f{i}];"
                    f"[bg_f{i}][fg_f{i}]overlay=(W-w)/2:(H-h)/2[v{i}];"
                )
            else:
                v_clips.append(f"[v{i}_raw]null[v{i}];")
            
            # Traitement audio avec micro-fade
            a_clips.append(
                f"[0:a]atrim=start={start}:end={end},asetpts=PTS-STARTPTS,"
                f"afade=t=in:st=0:d=0.05,afade=t=out:st={max(0, dur-0.05)}:d=0.05[a{i}];"
            )

        # Concaténation
        v_concat = "".join([f"[v{i}]" for i in range(len(keep_segments))])
        a_concat = "".join([f"[a{i}]" for i in range(len(keep_segments))])
        
        final_v = f"{v_concat}concat=n={len(keep_segments)}:v=1:a=0[v_raw]"
        final_a = f"{a_concat}concat=n={len(keep_segments)}:v=0:a=1[a_final]"
        
        # Injection des sous-titres
        sub_filter = ""
        if has_subtitles and sub_path:
            clean_sub_path = sub_path.replace("\\", "/").replace(":", "\\:")
            # On force setpts pour les sous-titres si problème de sync
            sub_filter = f";[v_raw]subtitles='{clean_sub_path}'[v_final]"
        else:
            sub_filter = ";[v_raw]copy[v_final]"

        return f"{''.join(v_clips)}{''.join(a_clips)}{final_v}{sub_filter};"

    def build_video_sync(
        self, 
        input_path: str, 
        output_path: str, 
        keep_segments: List[Dict[str, float]],
        sub_path: str = "",
        reframe_vertical: bool = True,
        quality_preset: str = "faster"
    ) -> bool:
        """Version synchrone pour Celery."""
        import asyncio
        return asyncio.run(self.build_video(input_path, output_path, keep_segments, sub_path, reframe_vertical, quality_preset))

    async def build_video(
        self, 
        input_path: str, 
        output_path: str, 
        keep_segments: List[Dict[str, float]],
        sub_path: str = "",
        reframe_vertical: bool = True,
        quality_preset: str = "faster"
    ) -> bool:
        """
        Assemble les segments en une vidéo finale fluide.
        """
        if not keep_segments:
            logger.error("Aucun segment à assembler.")
            return False

        filter_complex = self._generate_complex_filter(
            keep_segments, 
            has_subtitles=bool(sub_path), 
            sub_path=sub_path,
            reframe_vertical=reframe_vertical
        )

        # Commande optimisée pour CPU/RAM et qualité Social Media
        # -profile:v high -level:v 4.2 : Standard TikTok/Instagram
        # -max_muxing_queue_size 1024 : Évite les erreurs sur les timelines complexes
        command = [
            self.ffmpeg_path,
            "-i", input_path,
            "-filter_complex", filter_complex,
            "-map", "[v_final]",
            "-map", "[a_final]",
            "-c:v", "libx264",
            "-profile:v", "high",
            "-level:v", "4.2",
            "-preset", quality_preset,
            "-crf", "18", # Haute qualité (presque sans perte visuelle)
            "-pix_fmt", "yuv420p", # Compatibilité maximale tous lecteurs
            "-c:a", "aac",
            "-b:a", "256k", # Audio haute fidélité
            "-ar", "44100",
            "-max_muxing_queue_size", "1024",
            "-movflags", "+faststart", # Lecture immédiate (streaming)
            "-y",
            output_path
        ]

        logger.info(f"Rendu SmartCut en cours : {len(keep_segments)} segments")
        
        try:
            process = subprocess.run(
                command,
                capture_output=True,
                text=True,
                check=True
            )
            logger.info("Moteur FFmpeg : Rendu terminé avec succès.")
            return True
            
        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg Error: {e.stderr}")
            raise RuntimeError(f"Erreur de rendu : {e.stderr}")
