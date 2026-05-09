-- Schema pour SmartCut AI
-- 1. Table des Projets
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'idle', -- 'idle', 'uploading', 'processing', 'completed', 'failed'
    original_url TEXT,
    processed_url TEXT,
    duration FLOAT,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Storage Buckets (à créer via l'UI Supabase ou via SQL)
-- 'video-uploads' for raw files
-- 'video-exports' for processed files

-- 3. RLS (Row Level Security)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Les utilisateurs peuvent voir leurs propres projets"
    ON public.projects FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Les utilisateurs peuvent créer leurs propres projets"
    ON public.projects FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Les utilisateurs peuvent modifier leurs propres projets"
    ON public.projects FOR UPDATE
    USING (auth.uid() = user_id);
