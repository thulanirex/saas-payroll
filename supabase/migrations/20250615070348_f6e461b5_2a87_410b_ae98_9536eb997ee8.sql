
-- Create a table for tax settings
CREATE TABLE public.tax_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  setting_type text NOT NULL,
  setting_data jsonb NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, setting_type)
);

-- Add Row Level Security (RLS)
ALTER TABLE public.tax_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for tax settings
CREATE POLICY "Users can view their own tax settings" 
  ON public.tax_settings 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tax settings" 
  ON public.tax_settings 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tax settings" 
  ON public.tax_settings 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tax settings" 
  ON public.tax_settings 
  FOR DELETE 
  USING (auth.uid() = user_id);
