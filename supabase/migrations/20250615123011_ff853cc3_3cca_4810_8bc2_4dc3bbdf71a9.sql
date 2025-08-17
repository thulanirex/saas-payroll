
-- Create a table to store signup form submissions for manual processing
CREATE TABLE public.signup_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  company_name TEXT NOT NULL,
  company_size TEXT,
  country TEXT NOT NULL DEFAULT 'Zambia',
  submission_status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID
);

-- Add Row Level Security (though this will be admin-managed)
ALTER TABLE public.signup_submissions ENABLE ROW LEVEL SECURITY;

-- Create policy for public insert (anyone can submit)
CREATE POLICY "Anyone can submit signup forms" 
  ON public.signup_submissions 
  FOR INSERT 
  WITH CHECK (true);

-- Create policy for admin access only for viewing/managing
CREATE POLICY "Only admins can view submissions" 
  ON public.signup_submissions 
  FOR SELECT 
  USING (false); -- You'll manage this through Supabase dashboard

-- Create index for faster queries
CREATE INDEX idx_signup_submissions_status ON public.signup_submissions(submission_status);
CREATE INDEX idx_signup_submissions_created_at ON public.signup_submissions(created_at DESC);
