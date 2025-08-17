
-- Add type column to allowances table
ALTER TABLE public.allowances 
ADD COLUMN type text NOT NULL DEFAULT 'fixed' 
CHECK (type IN ('fixed', 'percentage'));

-- Add type column to deductions table  
ALTER TABLE public.deductions 
ADD COLUMN type text NOT NULL DEFAULT 'fixed'
CHECK (type IN ('fixed', 'percentage'));
