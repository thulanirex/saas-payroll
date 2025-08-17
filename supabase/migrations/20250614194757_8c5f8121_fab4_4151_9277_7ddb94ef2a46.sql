
-- Create global allowances table
CREATE TABLE public.global_allowances (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  default_amount DECIMAL(10,2) NOT NULL,
  taxable BOOLEAN NOT NULL DEFAULT true,
  category TEXT NOT NULL CHECK (category IN ('transport', 'housing', 'medical', 'meal', 'other')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create global deductions table
CREATE TABLE public.global_deductions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  default_amount DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('loan', 'advance', 'insurance', 'other')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create departments table
CREATE TABLE public.departments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  manager_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create job titles table
CREATE TABLE public.job_titles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  grade TEXT NOT NULL,
  min_salary DECIMAL(10,2) NOT NULL,
  max_salary DECIMAL(10,2) NOT NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create payslip templates table
CREATE TABLE public.payslip_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('standard', 'minimal', 'detailed')),
  primary_color TEXT NOT NULL DEFAULT '#10b981',
  secondary_color TEXT NOT NULL DEFAULT '#f3f4f6',
  include_company_logo BOOLEAN NOT NULL DEFAULT true,
  show_tax_breakdown BOOLEAN NOT NULL DEFAULT true,
  show_leave_information BOOLEAN NOT NULL DEFAULT true,
  header_style TEXT NOT NULL DEFAULT 'modern' CHECK (header_style IN ('modern', 'classic', 'minimal')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create company information table
CREATE TABLE public.company_information (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT 'Your Company Name',
  address TEXT NOT NULL DEFAULT 'Company Address, City, Country',
  phone TEXT NOT NULL DEFAULT '+260 XXX XXXXXX',
  email TEXT NOT NULL DEFAULT 'info@company.com',
  website TEXT NOT NULL DEFAULT 'www.company.com',
  tax_number TEXT NOT NULL DEFAULT 'TPIN: XXXXXXXXX',
  logo TEXT,
  default_template_id UUID REFERENCES public.payslip_templates(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Enable RLS on all global settings tables
ALTER TABLE public.global_allowances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_deductions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_titles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payslip_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_information ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for global allowances
CREATE POLICY "Users can manage their global allowances" 
  ON public.global_allowances 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Create RLS policies for global deductions
CREATE POLICY "Users can manage their global deductions" 
  ON public.global_deductions 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Create RLS policies for departments
CREATE POLICY "Users can manage their departments" 
  ON public.departments 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Create RLS policies for job titles
CREATE POLICY "Users can manage their job titles" 
  ON public.job_titles 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Create RLS policies for payslip templates
CREATE POLICY "Users can manage their payslip templates" 
  ON public.payslip_templates 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Create RLS policies for company information
CREATE POLICY "Users can manage their company information" 
  ON public.company_information 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Insert default global allowances for existing users
INSERT INTO public.global_allowances (user_id, name, default_amount, taxable, category)
SELECT 
  id,
  'Housing Allowance',
  2000,
  true,
  'housing'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.global_allowances WHERE name = 'Housing Allowance');

INSERT INTO public.global_allowances (user_id, name, default_amount, taxable, category)
SELECT 
  id,
  'Transport Allowance',
  1000,
  true,
  'transport'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.global_allowances WHERE name = 'Transport Allowance');

INSERT INTO public.global_allowances (user_id, name, default_amount, taxable, category)
SELECT 
  id,
  'Meal Allowance',
  500,
  false,
  'meal'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.global_allowances WHERE name = 'Meal Allowance');

INSERT INTO public.global_allowances (user_id, name, default_amount, taxable, category)
SELECT 
  id,
  'Medical Allowance',
  800,
  false,
  'medical'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.global_allowances WHERE name = 'Medical Allowance');

-- Insert default global deductions for existing users
INSERT INTO public.global_deductions (user_id, name, default_amount, category)
SELECT 
  id,
  'Staff Loan',
  0,
  'loan'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.global_deductions WHERE name = 'Staff Loan');

INSERT INTO public.global_deductions (user_id, name, default_amount, category)
SELECT 
  id,
  'Salary Advance',
  0,
  'advance'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.global_deductions WHERE name = 'Salary Advance');

INSERT INTO public.global_deductions (user_id, name, default_amount, category)
SELECT 
  id,
  'Group Life Insurance',
  50,
  'insurance'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.global_deductions WHERE name = 'Group Life Insurance');

-- Insert default departments for existing users
INSERT INTO public.departments (user_id, name, code)
SELECT 
  id,
  'Human Resources',
  'HR'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.departments WHERE name = 'Human Resources');

INSERT INTO public.departments (user_id, name, code)
SELECT 
  id,
  'Finance',
  'FIN'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.departments WHERE name = 'Finance');

INSERT INTO public.departments (user_id, name, code)
SELECT 
  id,
  'Information Technology',
  'IT'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.departments WHERE name = 'Information Technology');

INSERT INTO public.departments (user_id, name, code)
SELECT 
  id,
  'Operations',
  'OPS'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.departments WHERE name = 'Operations');

-- Insert default payslip templates for existing users
INSERT INTO public.payslip_templates (user_id, name, type, primary_color, secondary_color, include_company_logo, show_tax_breakdown, show_leave_information, header_style)
SELECT 
  id,
  'Professional Standard',
  'standard',
  '#10b981',
  '#f3f4f6',
  true,
  true,
  true,
  'modern'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.payslip_templates WHERE name = 'Professional Standard');

INSERT INTO public.payslip_templates (user_id, name, type, primary_color, secondary_color, include_company_logo, show_tax_breakdown, show_leave_information, header_style)
SELECT 
  id,
  'Corporate Minimal',
  'minimal',
  '#3b82f6',
  '#eff6ff',
  false,
  false,
  false,
  'minimal'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.payslip_templates WHERE name = 'Corporate Minimal');

INSERT INTO public.payslip_templates (user_id, name, type, primary_color, secondary_color, include_company_logo, show_tax_breakdown, show_leave_information, header_style)
SELECT 
  id,
  'Executive Detailed',
  'detailed',
  '#7c3aed',
  '#f3e8ff',
  true,
  true,
  true,
  'classic'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.payslip_templates WHERE name = 'Executive Detailed');

-- Insert default company information for existing users
INSERT INTO public.company_information (user_id, name, address, phone, email, website, tax_number)
SELECT 
  id,
  'Your Company Name',
  'Company Address, City, Country',
  '+260 XXX XXXXXX',
  'info@company.com',
  'www.company.com',
  'TPIN: XXXXXXXXX'
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.company_information);

-- Update company_information to set default_template_id to the first template for each user
UPDATE public.company_information 
SET default_template_id = (
  SELECT pt.id 
  FROM public.payslip_templates pt 
  WHERE pt.user_id = company_information.user_id 
  AND pt.name = 'Professional Standard'
  LIMIT 1
)
WHERE default_template_id IS NULL;
