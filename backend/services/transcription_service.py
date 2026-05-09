import whisper
import logging
import torch
import os
from typing import List, Dict, Any, Optional
from pathlib import Path

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SmartCut.Transcription")

class TranscriptionService:
    """
    Service de transcription utilisant OpenAI Whisper.
    Optimisé pour la détection de silences et la segmentation de contenu.
    """
    
    def __init__(self, model_name: str = "base", device: Optional[str] = None):
        """
        Initialise le modèle Whisper.
        Args:
            model_name: 'tiny', 'base', 'small', 'medium', 'large'
            device: 'cuda' ou 'cpu' (auto-détecté si None)
        """
        if device is None:
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
        else:
            self.device = device
            
        logger.info(f"Initialisation du modèle Whisper '{model_name}' sur {self.device}")
        self.model = whisper.load_model(model_name, device=self.device)

    def transcribe_sync(self, audio_path: str) -> List[Dict[str, Any]]:
        """Version synchrone pour Celery."""
        import asyncio
        return asyncio.run(self.transcribe(audio_path))

    async def transcribe(self, audio_path: str) -> List[Dict[str, Any]]:
        """
        Transcrit un fichier audio et retourne les segments avec timestamps.
        
        Returns:
            Une liste de segments: [{"start": 0.0, "end": 2.5, "text": "Bonjour..."}, ...]
        """
        if not os.path.exists(audio_path):
            logger.error(f"Fichier audio non trouvé: {audio_path}")
            raise FileNotFoundError("Fichier audio introuvable")

        logger.info(f"Transcription en cours pour: {audio_path}")
        
        try:
            # Paramètres optimisés :
            # - fp16 : Utilise la précision réduite si supporté (plus rapide sur GPU)
            # - verbose : False pour éviter de polluer les logs de prod
            result = self.model.transcribe(
                audio_path, 
                verbose=False,
                fp16=(self.device == "cuda"),
                word_timestamps=True
            )
            
            segments = []
            for segment in result["segments"]:
                segments.append({
                    "start": round(segment["start"], 3),
                    "end": round(segment["end"], 3),
                    "text": segment["text"].strip(),
                    "words": segment.get("words", [])
                })
            
            logger.info(f"Transcription terminée: {len(segments)} segments détectés")
            return segments

        except Exception as e:
            logger.error(f"Erreur lors de la transcription: {str(e)}")
            raise RuntimeError(f"Transcription failure: {str(e)}")

# Pipeline Integration Example:
# 1. Video -> Audio (AudioExtractor)
# 2. Audio -> Text (TranscriptionService)
# 3. Logic: Si (end_segment_N - start_segment_N+1) > 0.5s -> C'est un silence à couper.
