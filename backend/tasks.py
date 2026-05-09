import os
import uuid
import logging
from celery_app import celery_app
from services.audio_extractor import AudioExtractor
from services.transcription_service import TranscriptionService
from services.silence_detector import SilenceDetector
from services.timeline_generator import TimelineGenerator
from services.ffmpeg_engine import FFmpegEngine
from services.subtitle_service import SubtitleService
from services.storage_service import StorageService

# Initialize services
audio_extractor = AudioExtractor()
transcriber = TranscriptionService(model_name="base")
detector = SilenceDetector(min_silence_len=0.5)
timeline_gen = TimelineGenerator()
ffmpeg_engine = FFmpegEngine()
subtitle_service = SubtitleService()
storage_service = StorageService()

logger = logging.getLogger("SmartCut.Tasks")

@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, max_retries=3)
def process_video_task(self, input_path: str, output_path: str, job_id: str):
    """
    Background task to process video: Extract audio, transcribe, detect silences, and render.
    """
    try:
        self.update_state(state="PROGRESS", meta={"status": "Extracting audio...", "percent": 10})
        audio_path = audio_extractor.extract_sync(input_path)
        
        self.update_state(state="PROGRESS", meta={"status": "Transcribing (AI)...", "percent": 30})
        segments = transcriber.transcribe_sync(audio_path)
        
        self.update_state(state="PROGRESS", meta={"status": "Detecting silences...", "percent": 50})
        total_duration = segments[-1]["end"] if segments else 0
        cuts = detector.calculate_cuts(segments, total_duration)
        
        self.update_state(state="PROGRESS", meta={"status": "Generating timeline & subtitles...", "percent": 70})
        keep_segments = timeline_gen.get_keep_segments(total_duration, cuts)
        
        sub_path = f"/tmp/{job_id}.ass"
        subtitle_service.generate_dynamic_tiktok_ass(segments, sub_path)
        subtitle_service.generate_srt(segments, f"/tmp/{job_id}.srt")
        
        self.update_state(state="PROGRESS", meta={"status": "Rendering final video (FFmpeg)...", "percent": 85})
        ffmpeg_engine.build_video_sync(
            input_path, 
            output_path, 
            keep_segments, 
            sub_path=sub_path
        )

        self.update_state(state="PROGRESS", meta={"status": "Uploading to Cloud Storage...", "percent": 95})
        srt_tmp_path = f"/tmp/{job_id}.srt"
        
        # Upload video & srt
        video_cloud_url = storage_service.upload_file(output_path, f"exports/smartcut_{job_id}.mp4")
        srt_cloud_url = storage_service.upload_file(srt_tmp_path, f"subtitles/{job_id}.srt", content_type="text/plain")
        
        # Clean up local temporary files
        try:
            os.remove(input_path)
            os.remove(output_path)
            os.remove(sub_path)
            os.remove(srt_tmp_path)
        except Exception as e:
            logger.warning(f"Cleanup failed: {str(e)}")
        
        return {
            "status": "completed",
            "job_id": job_id,
            "preview_url": video_cloud_url or f"/exports/{os.path.basename(output_path)}",
            "srt_url": srt_cloud_url or f"/exports/{job_id}.srt"
        }

    except Exception as e:
        logger.error(f"Task failed for job {job_id}: {str(e)}")
        self.update_state(state="FAILURE", meta={"error": str(e)})
        raise e
