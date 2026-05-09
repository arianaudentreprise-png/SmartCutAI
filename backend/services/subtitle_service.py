import datetime
import logging
from typing import List, Dict, Any
from pathlib import Path

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SmartCut.SubtitleService")

class SubtitleService:
    """
    Service de génération de sous-titres dynamiques.
    Supporte les formats SRT (basique) et ASS (stylisé TikTok/Reels).
    """

    def format_timestamp_srt(self, seconds: float) -> str:
        """Convertit les secondes en format SRT: HH:MM:SS,mmm"""
        td = datetime.timedelta(seconds=seconds)
        total_seconds = int(td.total_seconds())
        hours = total_seconds // 3600
        minutes = (total_seconds % 3600) // 60
        secs = total_seconds % 60
        millis = int(td.microseconds / 1000)
        return f"{hours:02}:{minutes:02}:{secs:02},{millis:03}"

    def format_timestamp_ass(self, seconds: float) -> str:
        """Convertit les secondes en format ASS: H:MM:SS.cc"""
        td = datetime.timedelta(seconds=seconds)
        total_seconds = int(td.total_seconds())
        hours = total_seconds // 3600
        minutes = (total_seconds % 3600) // 60
        secs = total_seconds % 60
        centis = int(td.microseconds / 10000)
        return f"{hours:01}:{minutes:02}:{secs:02}.{centis:02}"

    def generate_srt(self, segments: List[Dict[str, Any]], output_path: str):
        """Génère un fichier .srt standard."""
        with open(output_path, "w", encoding="utf-8") as f:
            for i, segment in enumerate(segments):
                start = self.format_timestamp_srt(segment["start"])
                end = self.format_timestamp_srt(segment["end"])
                text = segment["text"].strip()
                f.write(f"{i + 1}\n{start} --> {end}\n{text}\n\n")
        logger.info(f"SRT généré: {output_path}")

    def generate_dynamic_tiktok_ass(self, segments: List[Dict[str, Any]], output_path: str):
        """
        Génère un fichier .ass avec animation "Karaoke" ou "Highlight".
        Affiche peu de mots à la fois pour un effet punchy.
        """
        header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[v4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: TikTokDynamic,Montserrat,110,&H0000FFFF,&H000000FF,&H00000000,&H00000000,1,0,0,0,100,100,0,0,1,8,2,2,10,10,450,1
"""
        # Alignment 2: Bottom Center
        # MarginV 450: Postion au dessus de la zone d'UI TikTok (Safe Zone)
        # &H0000FFFF est Jaune (format BGR: 00 Blue, 00 Green, FF Red, FF Green -> wait, ASS is AABBGGRR)
        # Jaune = &H0000FFFF
        # Blanc = &H00FFFFFF
        
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(header)
            f.write("\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
            
            for segment in segments:
                words = segment.get("words", [])
                if not words:
                    # Fallback sur le segment complet
                    start = self.format_timestamp_ass(segment["start"])
                    end = self.format_timestamp_ass(segment["end"])
                    text = segment["text"].strip().upper()
                    f.write(f"Dialogue: 0,{start},{end},TikTokDynamic,,0,0,0,,{text}\n")
                    continue

                # On groupe par 3 mots max pour l'effet TikTok
                group_size = 3
                for i in range(0, len(words), group_size):
                    group = words[i:i + group_size]
                    g_start = self.format_timestamp_ass(group[0]["start"])
                    g_end = self.format_timestamp_ass(group[-1]["end"])
                    
                    # Construction du texte avec highlight (si possible via ASS tags)
                    # Pour simplifier on affiche juste le block en majuscules
                    full_text = " ".join([w["word"].strip().upper() for w in group])
                    f.write(f"Dialogue: 0,{g_start},{g_end},TikTokDynamic,,0,0,0,,{full_text}\n")
        
        logger.info(f"ASS Dynamique généré: {output_path}")

    def generate_tiktok_ass(self, segments: List[Dict[str, Any]], output_path: str):
        """
        Génère un fichier .ass stylisé "TikTok/Reels".
        Position centrale, police grasse, ombre portée, contours.
        """
        header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[v4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: TikTokBold,Montserrat,80,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,1,0,0,0,100,100,0,0,1,6,2,5,10,10,900,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(header)
            for segment in segments:
                start = self.format_timestamp_ass(segment["start"])
                end = self.format_timestamp_ass(segment["end"])
                # Nettoyage et mise en majuscules pour le style TikTok
                text = segment["text"].strip().upper()
                f.write(f"Dialogue: 0,{start},{end},TikTokBold,,0,0,0,,{text}\n")
        
        logger.info(f"ASS (TikTok Style) généré: {output_path}")

    def get_ffmpeg_subtitle_filter(self, subtitle_path: str) -> str:
        """Retourne la chaîne de filtre pour incruster les sous-titres."""
        path = subtitle_path.replace("\\", "/").replace(":", "\\:")
        return f"subtitles='{path}'"
