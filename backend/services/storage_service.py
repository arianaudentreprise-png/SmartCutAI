import os
import boto3
from botocore.exceptions import ClientError
import logging
from typing import Optional

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SmartCut.StorageService")

class StorageService:
    """
    Service de gestion du stockage Cloud (S3 Compatible / Supabase Storage).
    Permet l'upload, le download et la gestion des URLs signées.
    """

    def __init__(self):
        self.bucket_name = os.getenv("STORAGE_BUCKET", "smartcut-assets")
        self.endpoint_url = os.getenv("STORAGE_ENDPOINT") # Pour Supabase / DigitalOcean / Minio
        self.access_key = os.getenv("STORAGE_ACCESS_KEY")
        self.secret_key = os.getenv("STORAGE_SECRET_KEY")
        self.region = os.getenv("STORAGE_REGION", "us-east-1")

        # Initialisation du client S3
        self.s3_client = boto3.client(
            "s3",
            endpoint_url=self.endpoint_url,
            aws_access_key_id=self.access_key,
            aws_secret_access_key=self.secret_key,
            region_name=self.region
        )

    def upload_file(self, local_path: str, cloud_path: str, content_type: str = "video/mp4") -> Optional[str]:
        """
        Upload un fichier local vers le cloud.
        Retourne l'URL publique ou signée.
        """
        try:
            logger.info(f"Uploading {local_path} to {cloud_path}...")
            self.s3_client.upload_file(
                local_path, 
                self.bucket_name, 
                cloud_path,
                ExtraArgs={'ContentType': content_type}
            )
            
            # Génération de l'URL (si le bucket est public ou via endpoint)
            if self.endpoint_url:
                url = f"{self.endpoint_url}/{self.bucket_name}/{cloud_path}"
            else:
                url = f"https://{self.bucket_name}.s3.{self.region}.amazonaws.com/{cloud_path}"
            
            logger.info(f"Upload réussi: {url}")
            return url

        except ClientError as e:
            logger.error(f"Erreur d'upload Cloud: {str(e)}")
            return None

    def delete_file(self, cloud_path: str) -> bool:
        """Supprime un fichier du cloud."""
        try:
            self.s3_client.delete_object(Bucket=self.bucket_name, Key=cloud_path)
            logger.info(f"Fichier supprimé du cloud: {cloud_path}")
            return True
        except ClientError as e:
            logger.error(f"Erreur de suppression Cloud: {str(e)}")
            return False

    def generate_presigned_url(self, cloud_path: str, expiration: int = 3600) -> Optional[str]:
        """Génère une URL d'accès temporaire (sécurisée)."""
        try:
            response = self.s3_client.generate_presigned_url(
                'get_object',
                Params={'Bucket': self.bucket_name, 'Key': cloud_path},
                ExpiresIn=expiration
            )
            return response
        except ClientError as e:
            logger.error(f"Erreur URL signée: {str(e)}")
            return None
