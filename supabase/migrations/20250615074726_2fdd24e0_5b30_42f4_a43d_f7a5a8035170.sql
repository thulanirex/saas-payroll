
-- Create employee documents table for storing files and documents
CREATE TABLE public.employee_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL, -- 'contract', 'cv', 'certificate', 'id_copy', 'qualification', 'performance_review', 'other'
  document_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  uploaded_by UUID NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Create employee qualifications table
CREATE TABLE public.employee_qualifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  qualification_type TEXT NOT NULL, -- 'degree', 'diploma', 'certificate', 'license', 'training'
  institution TEXT NOT NULL,
  qualification_name TEXT NOT NULL,
  field_of_study TEXT,
  grade_or_score TEXT,
  start_date DATE,
  completion_date DATE,
  expiry_date DATE,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  verification_date DATE,
  verification_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create employee work history table
CREATE TABLE public.employee_work_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  position_title TEXT NOT NULL,
  department TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT false,
  job_description TEXT,
  reason_for_leaving TEXT,
  supervisor_name TEXT,
  supervisor_contact TEXT,
  salary_range TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create employee emergency contacts table
CREATE TABLE public.employee_emergency_contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  contact_name TEXT NOT NULL,
  relationship TEXT NOT NULL,
  primary_phone TEXT NOT NULL,
  secondary_phone TEXT,
  email TEXT,
  address TEXT,
  is_primary_contact BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create employee notes/comments table for internal records
CREATE TABLE public.employee_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  note_type TEXT NOT NULL, -- 'general', 'performance', 'disciplinary', 'achievement', 'training'
  subject TEXT NOT NULL,
  content TEXT NOT NULL,
  is_confidential BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create storage bucket for employee documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('employee-documents', 'employee-documents', false);

-- RLS policies for employee_documents
ALTER TABLE public.employee_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view documents for their company employees" 
  ON public.employee_documents 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert documents for their company employees" 
  ON public.employee_documents 
  FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update documents for their company employees" 
  ON public.employee_documents 
  FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete documents for their company employees" 
  ON public.employee_documents 
  FOR DELETE 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

-- RLS policies for employee_qualifications
ALTER TABLE public.employee_qualifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage qualifications for their company employees" 
  ON public.employee_qualifications 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

-- RLS policies for employee_work_history
ALTER TABLE public.employee_work_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage work history for their company employees" 
  ON public.employee_work_history 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

-- RLS policies for employee_emergency_contacts
ALTER TABLE public.employee_emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage emergency contacts for their company employees" 
  ON public.employee_emergency_contacts 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

-- RLS policies for employee_notes
ALTER TABLE public.employee_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage notes for their company employees" 
  ON public.employee_notes 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

-- Storage policies for employee documents
CREATE POLICY "Users can upload employee documents" 
  ON storage.objects 
  FOR INSERT 
  WITH CHECK (bucket_id = 'employee-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Users can view employee documents" 
  ON storage.objects 
  FOR SELECT 
  USING (bucket_id = 'employee-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update employee documents" 
  ON storage.objects 
  FOR UPDATE 
  USING (bucket_id = 'employee-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete employee documents" 
  ON storage.objects 
  FOR DELETE 
  USING (bucket_id = 'employee-documents' AND auth.role() = 'authenticated');
