# SmartCut AI - Python Backend Architecture (Reference)

This folder contains a reference implementation using FastAPI, as requested.
Note: The live version of this app in AI Studio uses a modular TypeScript/Express backend due to environment constraints.

## Architecture
- **Framework**: FastAPI
- **Database**: PostgreSQL with SQLAlchemy (async)
- **Jobs**: Celery with Redis
- **Storage**: AWS S3 or Google Cloud Storage

## Suggested Structure
```text
backend/
├── app/
│   ├── api/
│   │   ├── api_v1/
│   │   │   ├── endpoints/
│   │   │   │   ├── videos.py
│   │   │   │   └── users.py
│   │   │   └── api.py
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   ├── models/
│   │   └── video.py
│   ├── schemas/
│   │   └── video.py
│   ├── services/
│   │   ├── video_processing.py
│   │   └── storage.py
│   ├── db/
│   │   ├── base.py
│   │   └── session.py
│   └── main.py
├── alembic/ (Database migrations)
├── worker/ (Celery worker)
└── .env
```

## Audio Extraction (FFmpeg)
Access service at `backend/services/audio_extractor.py`.

## Transcription (OpenAI Whisper)
Access service at `backend/services/transcription_service.py`.

## Video Rendering (FFmpeg Filter)
Access service at `backend/services/video_renderer.py`.

## Subtitles Generation (TikTok Style)
Access service at `backend/services/subtitle_service.py`.

## Database & Models (PostgreSQL)
The engine uses UUIDs and relational tables for secure SaaS operation.
- **Users**: Authentication and subscription data.
- **Projects**: Central repository for video metadata and montage logs.
- **VideoJobs**: History and tracking for Celery worker tasks.
- **Exports**: Final deliverables and subtitles.

## Cloud Storage (Boto3 / S3)
Access service at `backend/services/storage_service.py`.
The system uses S3-compatible storage for high availability.
- **Upload**: Automatic after rendering.
- **Security**: Supports pre-signed URLs for private assets.
- **Cleanup**: Automatic deletion of local temporary files.

```python
# Model Definition (SQLAlchemy)
class Project(Base):
    __tablename__ = "projects"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    name = Column(String, nullable=False)
    status = Column(String, index=True)
    cuts_data = Column(JSON) # Silence results
```

```python
# Pipeline de traitement final SmartCut AI avec Subtitles
@router.post("/process/{project_id}")
async def smart_cut_pipeline(project_id: str):
    # ... (Extraction, Transcription, Cuts)
    
    # 5. Génération Sous-titres (TikTok Dynamique)
    subtitle_service.generate_dynamic_tiktok_ass(segments, subtitle_path)
    subtitle_service.generate_srt(segments, srt_path)
    
    # 6. Rendu Final avec Moteur FFmpeg (Micro-fades)
    await ffmpeg_engine.build_video(video_path, output_path, keep_segments, sub_path=subtitle_path)
    
    return {
        "status": "completed",
        "preview_url": "/exports/result.mp4",
        "srt_url": "/exports/result.srt"
    }
```
