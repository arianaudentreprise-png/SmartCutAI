/**
 * Video Processing Types
 */

export enum VideoStatus {
  IDLE = 'idle',
  UPLOADING = 'uploading',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface VideoProject {
  id: string;
  name: string;
  status: VideoStatus;
  originalUrl?: string;
  processedUrl?: string;
  duration?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  tier: 'free' | 'pro' | 'enterprise';
}
