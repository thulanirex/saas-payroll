
-- Create employees table
CREATE TABLE public.employees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  employee_number TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  position TEXT NOT NULL,
  department TEXT NOT NULL,
  salary DECIMAL(10,2) NOT NULL,
  start_date DATE NOT NULL,
  bank_account TEXT,
  tax_number TEXT,
  napsa_number TEXT,
  nhima_number TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create allowances table
CREATE TABLE public.allowances (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  taxable BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create deductions table
CREATE TABLE public.deductions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create leave types table
CREATE TABLE public.leave_types (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  days_per_year INTEGER NOT NULL,
  carry_over_days INTEGER NOT NULL DEFAULT 0,
  color TEXT NOT NULL DEFAULT '#3B82F6',
  is_paid BOOLEAN NOT NULL DEFAULT true,
  requires_approval BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create leave requests table
CREATE TABLE public.leave_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
  leave_type_id UUID REFERENCES public.leave_types(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days INTEGER NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  applied_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  approved_by TEXT,
  approved_date TIMESTAMP WITH TIME ZONE,
  is_paid BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create absence records table
CREATE TABLE public.absence_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  reason TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT false,
  is_paid BOOLEAN NOT NULL DEFAULT false,
  created_by TEXT NOT NULL,
  created_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create payroll calculations table
CREATE TABLE public.payroll_calculations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
  gross_salary DECIMAL(10,2) NOT NULL,
  total_allowances DECIMAL(10,2) NOT NULL DEFAULT 0,
  taxable_income DECIMAL(10,2) NOT NULL,
  paye DECIMAL(10,2) NOT NULL,
  nhima DECIMAL(10,2) NOT NULL,
  napsa DECIMAL(10,2) NOT NULL,
  total_deductions DECIMAL(10,2) NOT NULL,
  net_salary DECIMAL(10,2) NOT NULL,
  period TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.allowances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deductions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.absence_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_calculations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for employees
CREATE POLICY "Users can view their company employees" 
  ON public.employees 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create employees for their company" 
  ON public.employees 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their company employees" 
  ON public.employees 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their company employees" 
  ON public.employees 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create RLS policies for allowances
CREATE POLICY "Users can view allowances for their employees" 
  ON public.allowances 
  FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = allowances.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can create allowances for their employees" 
  ON public.allowances 
  FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = allowances.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can update allowances for their employees" 
  ON public.allowances 
  FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = allowances.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can delete allowances for their employees" 
  ON public.allowances 
  FOR DELETE 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = allowances.employee_id AND employees.user_id = auth.uid()));

-- Create RLS policies for deductions
CREATE POLICY "Users can view deductions for their employees" 
  ON public.deductions 
  FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = deductions.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can create deductions for their employees" 
  ON public.deductions 
  FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = deductions.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can update deductions for their employees" 
  ON public.deductions 
  FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = deductions.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can delete deductions for their employees" 
  ON public.deductions 
  FOR DELETE 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = deductions.employee_id AND employees.user_id = auth.uid()));

-- Create RLS policies for leave types
CREATE POLICY "Users can view their leave types" 
  ON public.leave_types 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their leave types" 
  ON public.leave_types 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their leave types" 
  ON public.leave_types 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their leave types" 
  ON public.leave_types 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create RLS policies for leave requests
CREATE POLICY "Users can view leave requests for their employees" 
  ON public.leave_requests 
  FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = leave_requests.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can create leave requests for their employees" 
  ON public.leave_requests 
  FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = leave_requests.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can update leave requests for their employees" 
  ON public.leave_requests 
  FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = leave_requests.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can delete leave requests for their employees" 
  ON public.leave_requests 
  FOR DELETE 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = leave_requests.employee_id AND employees.user_id = auth.uid()));

-- Create RLS policies for absence records
CREATE POLICY "Users can view absence records for their employees" 
  ON public.absence_records 
  FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = absence_records.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can create absence records for their employees" 
  ON public.absence_records 
  FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = absence_records.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can update absence records for their employees" 
  ON public.absence_records 
  FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = absence_records.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can delete absence records for their employees" 
  ON public.absence_records 
  FOR DELETE 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = absence_records.employee_id AND employees.user_id = auth.uid()));

-- Create RLS policies for payroll calculations
CREATE POLICY "Users can view payroll calculations for their employees" 
  ON public.payroll_calculations 
  FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = payroll_calculations.employee_id AND employees.user_id = auth.uid()));

CREATE POLICY "Users can create payroll calculations for their employees" 
  ON public.payroll_calculations 
  FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.employees WHERE employees.id = payroll_calculations.employee_id AND employees.user_id = auth.uid()));

-- Insert default leave types for new users
INSERT INTO public.leave_types (user_id, name, days_per_year, carry_over_days, color, is_paid, requires_approval)
SELECT 
  id,
  'Annual Leave',
  21,
  5,
  '#22C55E',
  true,
  true
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.leave_types WHERE name = 'Annual Leave');

INSERT INTO public.leave_types (user_id, name, days_per_year, carry_over_days, color, is_paid, requires_approval)
SELECT 
  id,
  'Sick Leave',
  10,
  0,
  '#EF4444',
  true,
  false
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.leave_types WHERE name = 'Sick Leave');

INSERT INTO public.leave_types (user_id, name, days_per_year, carry_over_days, color, is_paid, requires_approval)
SELECT 
  id,
  'Maternity Leave',
  90,
  0,
  '#F59E0B',
  true,
  true
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.leave_types WHERE name = 'Maternity Leave');

INSERT INTO public.leave_types (user_id, name, days_per_year, carry_over_days, color, is_paid, requires_approval)
SELECT 
  id,
  'Unpaid Leave',
  5,
  0,
  '#6B7280',
  false,
  true
FROM auth.users
WHERE id NOT IN (SELECT DISTINCT user_id FROM public.leave_types WHERE name = 'Unpaid Leave');
