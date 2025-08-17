
-- Add type column to global_allowances table
ALTER TABLE public.global_allowances 
ADD COLUMN type text NOT NULL DEFAULT 'fixed' 
CHECK (type IN ('fixed', 'percentage'));

-- Add type column to global_deductions table  
ALTER TABLE public.global_deductions 
ADD COLUMN type text NOT NULL DEFAULT 'fixed'
CHECK (type IN ('fixed', 'percentage'));
