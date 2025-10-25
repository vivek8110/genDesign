-- Create storage bucket for generated videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('generated-videos', 'generated-videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for generated videos
-- Allow anyone to view generated videos (since bucket is public)
CREATE POLICY "Users can view generated videos" ON storage.objects
    FOR SELECT 
    USING (bucket_id = 'generated-videos');

-- Allow authenticated users to upload generated videos
CREATE POLICY "Users can upload generated videos" ON storage.objects
    FOR INSERT 
    WITH CHECK (
        bucket_id = 'generated-videos' AND 
        auth.role() = 'authenticated'
    );

-- Allow users to update their own generated videos
-- This checks if the first folder in the path matches their user ID
CREATE POLICY "Users can update their generated videos" ON storage.objects
    FOR UPDATE 
    USING (
        bucket_id = 'generated-videos' AND 
        auth.role() = 'authenticated' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- Allow users to delete their own generated videos
CREATE POLICY "Users can delete their generated videos" ON storage.objects
    FOR DELETE 
    USING (
        bucket_id = 'generated-videos' AND 
        auth.role() = 'authenticated' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );
