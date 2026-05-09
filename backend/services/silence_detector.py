from typing import List, Dict, Any
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SmartCut.SilenceDetector")

class SilenceDetector:
    """
    Algorithme de détection intelligente des pauses et silences.
    Utilise les segments de transcription pour identifier les zones de vide.
    """

    def __init__(
        self, 
        min_silence_len: float = 0.4, 
        padding_start: float = 0.1, 
        padding_end: float = 0.2
    ):
        """
        Args:
            min_silence_len: Durée minimale (s) pour qu'un vide soit considéré comme un silence à couper.
            padding_start: Temps conservé avant la parole (évite de couper le début des mots).
            padding_end: Temps conservé après la parole (conserve le rythme naturel).
        """
        self.min_silence_len = min_silence_len
        self.padding_start = padding_start
        self.padding_end = padding_end

    def calculate_cuts(self, segments: List[Dict[str, Any]], total_duration: float) -> List[Dict[str, float]]:
        """
        Calcule les segments à RETIRER de la vidéo.
        
        Args:
            segments: Liste des segments de parole (issus de Whisper).
            total_duration: Durée totale de la vidéo originale.
            
        Returns:
            Liste des zones de silences: [{"start": 1.2, "end": 2.5, "type": "silence"}, ...]
        """
        if not segments:
            return []

        cuts = []
        last_speech_end = 0.0

        for i, segment in enumerate(segments):
            speech_start = segment["start"]
            speech_end = segment["end"]

            # 1. Détection du silence entre la fin précédente et le début actuel
            silence_start = last_speech_end
            silence_end = speech_start

            # Appliquer le padding pour un rythme naturel
            # On ne coupe pas juste avant qu'il parle, on laisse 0.1s
            adjusted_silence_start = silence_start + self.padding_end
            adjusted_silence_end = silence_end - self.padding_start

            silence_duration = adjusted_silence_end - adjusted_silence_start

            if silence_duration >= self.min_silence_len:
                cuts.append({
                    "start": round(max(0, adjusted_silence_start), 3),
                    "end": round(adjusted_silence_end, 3),
                    "duration": round(silence_duration, 3),
                    "type": "long_pause" if silence_duration > 1.5 else "breath"
                })

            last_speech_end = speech_end

        # 2. Vérifier le silence à la fin de la vidéo
        final_silence_start = last_speech_end + self.padding_end
        if total_duration - final_silence_start >= self.min_silence_len:
            cuts.append({
                "start": round(final_silence_start, 3),
                "end": round(total_duration, 3),
                "duration": round(total_duration - final_silence_start, 3),
                "type": "outro_silence"
            })

        logger.info(f"Analyse terminée : {len(cuts)} silences identifiés pour suppression.")
        return cuts

    def identify_hesitations(self, segments: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Identifie les segments contenant des tics de langage (euh, bah, alors...).
        Permet un montage encore plus fin.
        """
        fillers = ["euh", "uh", "um", "ah", "bah", "alors", "du coup"]
        hesitations = []

        for segment in segments:
            text_lower = segment["text"].lower()
            if any(filler in text_lower for filler in fillers) and len(text_lower.split()) <= 2:
                hesitations.append({
                    "start": segment["start"],
                    "end": segment["end"],
                    "text": segment["text"],
                    "type": "filler_word"
                })
        
        return hesitations
