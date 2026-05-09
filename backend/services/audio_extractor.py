import subprocess
import os
import logging
from pathlib import Path
from typing import Optional

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SmartCut.AudioExtractor")

class AudioExtractor:
    """
    Service dédié à l'extraction audio haute performance via FFmpeg.
    Optimisé pour la transcription AI (Whisper).
    """
    
    def __init__(self, ffmpeg_path: str = "ffmpeg"):
        self.ffmpeg_path = ffmpeg_path

    def extract_sync(self, video_path: str, output_format: str = "wav") -> Optional[str]:
        """Version synchrone pour Celery."""
        import asyncio
        return asyncio.run(self.extract(video_path, output_format))

    async def extract(self, video_path: str, output_format: str = "wav") -> Optional[str]:
        """
        Extrait l'audio d'une vidéo.
        
        Args:
            video_path: Chemin absolu vers le fichier vidéo source.
            output_format: Format de sortie (par défaut wav pour Whisper).
            
        Returns:
            Le chemin vers le fichier audio généré.
        """
        video_file = Path(video_path)
        if not video_file.exists():
            logger.error(f"Fichier source introuvable: {video_path}")
            raise FileNotFoundError("Vidéo introuvable")

        # Définition du chemin de sortie
        output_path = video_file.with_suffix(f".{output_format}")
        
        # Commande FFmpeg optimisée :
        # -vn : Ignore le flux vidéo (rapide)
        # -acodec pcm_s16le : Codec non compressé (idéal pour traitement)
        # -ar 16000 : Échantillonnage 16kHz (Standard Whisper AI)
        # -ac 1 : Mono (réduit la taille et complexité)
        # -y : Écrase si déjà présent
        command = [
            self.ffmpeg_path,
            "-i", str(video_file),
            "-vn",
            "-acodec", "pcm_s16le",
            "-ar", "16000",
            "-ac", "1",
            "-y",
            str(output_path)
        ]

        logger.info(f"Démarrage extraction audio pour: {video_file.name}")

        try:
            # Exécution synchrone via subprocess (à wrapper en thread-safe si utilisé dans FastAPI)
            process = subprocess.run(
                command,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                check=True
            )
            
            logger.info(f"Extraction terminée avec succès: {output_path}")
            return str(output_path)
            
        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg failed with exit code {e.returncode}")
            logger.error(f"Stderr: {e.stderr}")
            raise RuntimeError(f"Erreur FFmpeg: {e.stderr}")
            
        except Exception as e:
            logger.error(f"Unexpected error: {str(e)}")
            raise

# Exemple d'usage :
# extractor = AudioExtractor()
# audio_path = await extractor.extract("/tmp/video.mp4")
