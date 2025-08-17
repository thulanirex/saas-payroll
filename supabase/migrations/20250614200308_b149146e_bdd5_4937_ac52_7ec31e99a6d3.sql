
-- Enable RLS on company_information table
ALTER TABLE public.company_information ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for company_information
CREATE POLICY "Users can view their own company information" 
  ON public.company_information 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own company information" 
  ON public.company_information 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own company information" 
  ON public.company_information 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own company information" 
  ON public.company_information 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create storage bucket for company logos
INSERT INTO storage.buckets (id, name, public)
VALUES ('company-logos', 'company-logos', true);

-- Create storage policies for company logos
CREATE POLICY "Users can view company logos" 
  ON storage.objects 
  FOR SELECT 
  USING (bucket_id = 'company-logos');

CREATE POLICY "Users can upload their own company logos" 
  ON storage.objects 
  FOR INSERT 
  WITH CHECK (
    bucket_id = 'company-logos' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own company logos" 
  ON storage.objects 
  FOR UPDATE 
  USING (
    bucket_id = 'company-logos' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own company logos" 
  ON storage.objects 
  FOR DELETE 
  USING (
    bucket_id = 'company-logos' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );
