
-- First, let's make sure the bucket is public so files can be accessed
UPDATE storage.buckets 
SET public = true 
WHERE id = 'employee-documents';

-- Drop existing policies if they exist and recreate them with better permissions
DROP POLICY IF EXISTS "Users can upload employee documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view employee documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can update employee documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete employee documents" ON storage.objects;

-- Create more permissive policies for employee documents
CREATE POLICY "Anyone can view employee documents" 
  ON storage.objects 
  FOR SELECT 
  USING (bucket_id = 'employee-documents');

CREATE POLICY "Authenticated users can upload employee documents" 
  ON storage.objects 
  FOR INSERT 
  WITH CHECK (bucket_id = 'employee-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update employee documents" 
  ON storage.objects 
  FOR UPDATE 
  USING (bucket_id = 'employee-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete employee documents" 
  ON storage.objects 
  FOR DELETE 
  USING (bucket_id = 'employee-documents' AND auth.role() = 'authenticated');
