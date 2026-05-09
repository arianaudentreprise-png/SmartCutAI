import subprocess
import os
import logging
from pathlib import Path
from typing import Optional

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SmartCut.VideoRenderer")

class VideoRenderer:
    """
    Moteur de rendu vidéo utilisant FFmpeg pour l'assemblage final des segments.
    Optimisé pour la vitesse (Fast Encoding) et la qualité (Smart Rendering).
    """

    def __init__(self, ffmpeg_path: str = "ffmpeg"):
        self.ffmpeg_path = ffmpeg_path

    async def render(
        self, 
        input_path: str, 
        output_path: str, 
        filter_complex: str,
        preset: str = "ultrafast",
        crf: int = 23
    ) -> bool:
        """
        Exécute le rendu de la vidéo finale.
        
        Args:
            input_path: Vidéo source.
            output_path: Destination du résultat.
            filter_complex: Chaîne de filtrage FFmpeg (générée par TimelineGenerator).
            preset: Vitesse d'encodage (ultrafast, superfast, veryfast, faster, fast, medium, slow).
            crf: Facteur de qualité (0-51, 18-28 est standard, plus bas = meilleure qualité).
        """
        if not os.path.exists(input_path):
            logger.error(f"Fichier source introuvable pour le rendu: {input_path}")
            return False

        # Commande FFmpeg optimisée :
        # -preset : Influence la vitesse vs taux de compression
        # -crf : Constant Rate Factor (Qualité visuelle constante)
        # -c:a aac : Codec audio standard compatible partout
        command = [
            self.ffmpeg_path,
            "-i", input_path,
            "-filter_complex", filter_complex,
            "-map", "[v]",
            "-map", "[a]",
            "-c:v", "libx264",
            "-preset", preset,
            "-crf", str(crf),
            "-c:a", "aac",
            "-b:a", "192k",
            "-movflags", "+faststart", # Optimise pour le web (lecture streamable)
            "-y", # Écrase sans demander
            output_path
        ]

        logger.info(f"Démarrage du rendu vidéo: {output_path}")
        
        try:
            # On utilise subprocess.run
            # Note: Dans une application de production réelle, on utiliserait 
            # une file de tâches (Celery/Redis) car le rendu est long.
            process = subprocess.run(
                command,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                check=True
            )
            
            logger.info("Rendu terminé avec succès.")
            return True
            
        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg Render failed: {e.stderr}")
            raise RuntimeError(f"Rendu échoué: {e.stderr}")
            
        except Exception as e:
            logger.error(f"Unexpected rendering error: {str(e)}")
            raise

# Pipeline Execution Example:
# renderer = VideoRenderer()
# success = await renderer.render(
#    "raw_video.mp4", 
#    "smartcut_result.mp4", 
#    timeline_filter_string
# )
