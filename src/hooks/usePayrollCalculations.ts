
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Employee } from '@/types/employee';
import { calculatePayroll } from '@/utils/zambianTax';
import { calculateTotalAllowances, calculateTotalDeductions, getEmployeeGrossSalary } from '@/utils/payrollCalculations';
import { useYTDCalculations } from './useYTDCalculations';

export interface PayrollCalculation {
  id: string;
  employee_id: string;
  period: string;
  gross_salary: number;
  total_allowances: number;
  taxable_income: number;
  paye: number;
  napsa: number;
  nhima: number;
  total_deductions: number;
  net_salary: number;
  created_at: string;
}

export const usePayrollCalculations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { updateYTDSummary } = useYTDCalculations();
  const [payrollCalculations, setPayrollCalculations] = useState<PayrollCalculation[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch payroll calculations from database
  const fetchPayrollCalculations = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('payroll_calculations')
        .select(`
          *,
          employees!inner(user_id)
        `)
        .eq('employees.user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform the data to match our interface
      const transformedData = (data || []).map(calc => ({
        id: calc.id,
        employee_id: calc.employee_id,
        period: calc.period,
        gross_salary: calc.gross_salary,
        total_allowances: calc.total_allowances,
        taxable_income: calc.taxable_income,
        paye: calc.paye,
        napsa: calc.napsa,
        nhima: calc.nhima,
        total_deductions: calc.total_deductions,
        net_salary: calc.net_salary,
        created_at: calc.created_at
      }));

      setPayrollCalculations(transformedData);
    } catch (error) {
      console.error('Error fetching payroll calculations:', error);
      toast({
        title: "Error",
        description: "Failed to load payroll calculations.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Save payroll calculations for a specific period with YTD updates
  const savePayrollCalculations = async (employees: Employee[], period: string) => {
    if (!user) return;

    try {
      const calculations = [];
      
      for (const employee of employees) {
        const totalAllowances = calculateTotalAllowances(employee.allowances, employee.salary);
        const totalDeductions = calculateTotalDeductions(employee.deductions, employee.salary);
        const grossSalary = employee.salary + totalAllowances; // Basic salary + allowances
        const payrollCalc = await calculatePayroll(employee.salary, totalAllowances, totalDeductions);

        calculations.push({
          employee_id: employee.id,
          period,
          gross_salary: grossSalary,
          total_allowances: totalAllowances,
          taxable_income: payrollCalc.taxableIncome,
          paye: payrollCalc.paye,
          napsa: payrollCalc.napsa,
          nhima: payrollCalc.nhima,
          total_deductions: payrollCalc.totalDeductions,
          net_salary: payrollCalc.netSalary
        });

        // Update YTD summary for each employee
        await updateYTDSummary(employee.id, period, payrollCalc);
      }

      // First, delete any existing calculations for this period
      const { error: deleteError } = await supabase
        .from('payroll_calculations')
        .delete()
        .eq('period', period)
        .in('employee_id', employees.map(e => e.id));

      if (deleteError) throw deleteError;

      // Insert new calculations
      const { error: insertError } = await supabase
        .from('payroll_calculations')
        .insert(calculations);

      if (insertError) throw insertError;

      toast({
        title: "Payroll processed",
        description: `Payroll calculations saved for ${period} with YTD updates`,
      });

      // Refresh the calculations
      await fetchPayrollCalculations();
    } catch (error) {
      console.error('Error saving payroll calculations:', error);
      toast({
        title: "Error",
        description: "Failed to save payroll calculations.",
        variant: "destructive",
      });
    }
  };

  // Get calculations for a specific period
  const getCalculationsForPeriod = (period: string) => {
    return payrollCalculations.filter(calc => calc.period === period);
  };

  // Check if payroll has been processed for a period
  const isPayrollProcessedForPeriod = (period: string) => {
    return payrollCalculations.some(calc => calc.period === period);
  };

  // Load calculations when user changes
  useEffect(() => {
    if (user) {
      fetchPayrollCalculations();
    }
  }, [user]);

  return {
    payrollCalculations,
    loading,
    savePayrollCalculations,
    getCalculationsForPeriod,
    isPayrollProcessedForPeriod,
    refetch: fetchPayrollCalculations
  };
};
