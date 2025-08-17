

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface YTDSummary {
  id: string;
  employee_id: string;
  year: number;
  ytd_gross_salary: number;
  ytd_total_allowances: number;
  ytd_taxable_income: number;
  ytd_paye: number;
  ytd_napsa: number;
  ytd_nhima: number;
  ytd_total_deductions: number;
  ytd_net_salary: number;
  ytd_other_deductions: number;
  periods_processed: number;
  last_updated: string;
  created_at: string;
}

export const useYTDCalculations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [ytdSummaries, setYTDSummaries] = useState<YTDSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchYTDSummaries = useCallback(async (year?: number) => {
    if (!user?.id) {
      console.log('No user ID, clearing summaries and stopping load');
      setYTDSummaries([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('Fetching YTD summaries for user:', user.id, 'year:', year);
      
      // First get all employee IDs for this user
      const { data: employees, error: employeesError } = await supabase
        .from('employees')
        .select('id')
        .eq('user_id', user.id);

      if (employeesError) {
        console.error('Error fetching employees:', employeesError);
        throw employeesError;
      }

      if (!employees || employees.length === 0) {
        console.log('No employees found for user');
        setYTDSummaries([]);
        setLoading(false);
        return;
      }

      const employeeIds = employees.map(emp => emp.id);
      console.log('Found employee IDs:', employeeIds);

      // Then get YTD summaries for those employees
      let query = supabase
        .from('payroll_ytd_summary')
        .select('*')
        .in('employee_id', employeeIds);

      if (year) {
        query = query.eq('year', year);
      }

      const { data, error } = await query.order('year', { ascending: false });

      if (error) {
        console.error('Error fetching YTD summaries:', error);
        throw error;
      }
      
      console.log('Successfully fetched YTD summaries:', data?.length || 0);
      setYTDSummaries(data || []);
    } catch (error) {
      console.error('Error fetching YTD summaries:', error);
      toast({
        title: "Error",
        description: "Failed to load YTD summaries.",
        variant: "destructive",
      });
      setYTDSummaries([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id, toast]);

  const getYTDSummaryForEmployee = useCallback((employeeId: string, year: number): YTDSummary | null => {
    return ytdSummaries.find(summary => 
      summary.employee_id === employeeId && summary.year === year
    ) || null;
  }, [ytdSummaries]);

  const updateYTDSummary = useCallback(async (
    employeeId: string,
    period: string,
    payrollData: {
      grossSalary: number;
      totalAllowances: number;
      taxableIncome: number;
      paye: number;
      napsa: number;
      nhima: number;
      totalDeductions: number;
      netSalary: number;
      otherDeductions?: number;
    }
  ) => {
    try {
      console.log('Updating YTD summary for employee:', employeeId, 'period:', period);
      
      // Check if this period has already been processed for this employee
      const year = new Date(`${period} 1`).getFullYear();
      const { data: existingCalculation } = await supabase
        .from('payroll_calculations')
        .select('id')
        .eq('employee_id', employeeId)
        .eq('period', period)
        .single();

      // Only update YTD if this is a new calculation (not updating existing)
      if (!existingCalculation) {
        console.log('Processing new payroll period, updating YTD');
        const { error } = await supabase.rpc('update_payroll_ytd', {
          p_employee_id: employeeId,
          p_period: period,
          p_gross_salary: payrollData.grossSalary,
          p_total_allowances: payrollData.totalAllowances,
          p_taxable_income: payrollData.taxableIncome,
          p_paye: payrollData.paye,
          p_napsa: payrollData.napsa,
          p_nhima: payrollData.nhima,
          p_total_deductions: payrollData.totalDeductions,
          p_net_salary: payrollData.netSalary,
          p_other_deductions: payrollData.otherDeductions || 0
        });

        if (error) {
          console.error('Error updating YTD:', error);
          throw error;
        }
        console.log('YTD updated successfully');
      } else {
        console.log('Period already processed, skipping YTD update');
      }

      // Refresh the summaries
      await fetchYTDSummaries();
    } catch (error) {
      console.error('Error updating YTD summary:', error);
      throw error;
    }
  }, [fetchYTDSummaries]);

  // Only fetch on mount and when user changes
  useEffect(() => {
    if (user?.id) {
      console.log('Initial YTD fetch triggered for user:', user.id);
      fetchYTDSummaries();
    } else {
      console.log('No user, clearing YTD summaries');
      setYTDSummaries([]);
      setLoading(false);
    }
  }, [fetchYTDSummaries]);

  return {
    ytdSummaries,
    loading,
    fetchYTDSummaries,
    getYTDSummaryForEmployee,
    updateYTDSummary,
    refetch: fetchYTDSummaries
  };
};

