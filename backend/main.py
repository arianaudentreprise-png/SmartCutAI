from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Any
import uuid
import os
import logging
from celery.result import AsyncResult
from celery_app import celery_app
from tasks import process_video_task
from services.logging_conf import setup_logging

# Setup logging
setup_logging()
logger = logging.getLogger("SmartCut")

app = FastAPI(title="SmartCut AI Engine")

# CORS for direct browser interaction
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Schemas ---
class JobStatusResponse(BaseModel):
    job_id: str
    status: str
    progress: Optional[dict] = None
    result: Optional[dict] = None

class CreateJobResponse(BaseModel):
    job_id: str
    task_id: str
    status: str

@app.post("/process", response_model=CreateJobResponse)
async def process_video(file: UploadFile = File(...)):
    """
    Déclenche le traitement vidéo en arrière-plan via Celery.
    """
    job_id = str(uuid.uuid4())
    logger.info(f"Nouveau job de traitement reçu: {job_id} pour le fichier {file.filename}")
    
    temp_path = f"/tmp/{job_id}_{file.filename}"
    output_path = f"/tmp/smartcut_{job_id}.mp4"
    
    try:
        # 1. Sauvegarde locale rapide
        with open(temp_path, "wb") as buffer:
            buffer.write(await file.read())
        
        # 2. Envoi à Celery
        task = process_video_task.delay(temp_path, output_path, job_id)
        logger.info(f"Task Celery créée: {task.id} pour le job {job_id}")
        
        return {
            "job_id": job_id,
            "task_id": task.id,
            "status": "queued"
        }

    except Exception as e:
        logger.error(f"Erreur lors de la soumission du job {job_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/status/{task_id}", response_model=JobStatusResponse)
async def get_job_status(task_id: str):
    """
    Récupère l'état d'avancement du job.
    """
    task_result = AsyncResult(task_id, app=celery_app)
    
    response = {
        "job_id": task_id,
        "status": task_result.status,
    }
    
    if task_result.status == "PROGRESS":
        response["progress"] = task_result.info
    elif task_result.status == "SUCCESS":
        response["result"] = task_result.result
    elif task_result.status == "FAILURE":
        response["result"] = {"error": str(task_result.info)}
        
    return response

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
