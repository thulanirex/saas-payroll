
-- Add YTD tracking table for cumulative payroll data
CREATE TABLE public.payroll_ytd_summary (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL,
  year INTEGER NOT NULL,
  ytd_gross_salary NUMERIC NOT NULL DEFAULT 0,
  ytd_total_allowances NUMERIC NOT NULL DEFAULT 0,
  ytd_taxable_income NUMERIC NOT NULL DEFAULT 0,
  ytd_paye NUMERIC NOT NULL DEFAULT 0,
  ytd_napsa NUMERIC NOT NULL DEFAULT 0,
  ytd_nhima NUMERIC NOT NULL DEFAULT 0,
  ytd_total_deductions NUMERIC NOT NULL DEFAULT 0,
  ytd_net_salary NUMERIC NOT NULL DEFAULT 0,
  ytd_other_deductions NUMERIC NOT NULL DEFAULT 0,
  periods_processed INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(employee_id, year)
);

-- Add indexes for better performance
CREATE INDEX idx_payroll_ytd_employee_year ON public.payroll_ytd_summary(employee_id, year);
CREATE INDEX idx_payroll_ytd_year ON public.payroll_ytd_summary(year);

-- Add payroll processing batches table for tracking bulk operations
CREATE TABLE public.payroll_processing_batches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  period TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  total_employees INTEGER NOT NULL DEFAULT 0,
  processed_employees INTEGER NOT NULL DEFAULT 0,
  failed_employees INTEGER NOT NULL DEFAULT 0,
  error_details JSONB,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_by UUID NOT NULL,
  employee_selection JSONB, -- Store which employees were selected
  processing_options JSONB -- Store processing options/settings
);

-- Add RLS policies for payroll_ytd_summary
ALTER TABLE public.payroll_ytd_summary ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view YTD data for their employees" 
  ON public.payroll_ytd_summary 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert YTD data for their employees" 
  ON public.payroll_ytd_summary 
  FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update YTD data for their employees" 
  ON public.payroll_ytd_summary 
  FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM public.employees e 
      WHERE e.id = employee_id AND e.user_id = auth.uid()
    )
  );

-- Add RLS policies for payroll_processing_batches
ALTER TABLE public.payroll_processing_batches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their payroll batches" 
  ON public.payroll_processing_batches 
  FOR SELECT 
  USING (created_by = auth.uid());

CREATE POLICY "Users can create payroll batches" 
  ON public.payroll_processing_batches 
  FOR INSERT 
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update their payroll batches" 
  ON public.payroll_processing_batches 
  FOR UPDATE 
  USING (created_by = auth.uid());

-- Function to update YTD values after payroll processing
CREATE OR REPLACE FUNCTION public.update_payroll_ytd(
  p_employee_id UUID,
  p_period TEXT,
  p_gross_salary NUMERIC,
  p_total_allowances NUMERIC,
  p_taxable_income NUMERIC,
  p_paye NUMERIC,
  p_napsa NUMERIC,
  p_nhima NUMERIC,
  p_total_deductions NUMERIC,
  p_net_salary NUMERIC,
  p_other_deductions NUMERIC DEFAULT 0
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_year INTEGER;
BEGIN
  -- Extract year from period (assuming format like "January 2024")
  current_year := EXTRACT(YEAR FROM TO_DATE(p_period, 'Month YYYY'));
  
  -- Insert or update YTD summary
  INSERT INTO public.payroll_ytd_summary (
    employee_id,
    year,
    ytd_gross_salary,
    ytd_total_allowances,
    ytd_taxable_income,
    ytd_paye,
    ytd_napsa,
    ytd_nhima,
    ytd_total_deductions,
    ytd_net_salary,
    ytd_other_deductions,
    periods_processed
  )
  VALUES (
    p_employee_id,
    current_year,
    p_gross_salary,
    p_total_allowances,
    p_taxable_income,
    p_paye,
    p_napsa,
    p_nhima,
    p_total_deductions,
    p_net_salary,
    p_other_deductions,
    1
  )
  ON CONFLICT (employee_id, year)
  DO UPDATE SET
    ytd_gross_salary = payroll_ytd_summary.ytd_gross_salary + p_gross_salary,
    ytd_total_allowances = payroll_ytd_summary.ytd_total_allowances + p_total_allowances,
    ytd_taxable_income = payroll_ytd_summary.ytd_taxable_income + p_taxable_income,
    ytd_paye = payroll_ytd_summary.ytd_paye + p_paye,
    ytd_napsa = payroll_ytd_summary.ytd_napsa + p_napsa,
    ytd_nhima = payroll_ytd_summary.ytd_nhima + p_nhima,
    ytd_total_deductions = payroll_ytd_summary.ytd_total_deductions + p_total_deductions,
    ytd_net_salary = payroll_ytd_summary.ytd_net_salary + p_net_salary,
    ytd_other_deductions = payroll_ytd_summary.ytd_other_deductions + p_other_deductions,
    periods_processed = payroll_ytd_summary.periods_processed + 1,
    last_updated = now();
END;
$$;
