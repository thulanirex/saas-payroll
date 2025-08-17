
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Employee } from '@/types/employee';
import { calculatePayroll } from '@/utils/zambianTax';
import { useYTDCalculations } from './useYTDCalculations';
import { useFeatureGate } from '@/hooks/useFeatureGate';

export interface ProcessingBatch {
  id: string;
  period: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  total_employees: number;
  processed_employees: number;
  failed_employees: number;
  error_details?: any;
  started_at: string;
  completed_at?: string;
  created_by: string;
  employee_selection?: any;
  processing_options?: any;
}

export const useBulkPayrollProcessing = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { updateYTDSummary } = useYTDCalculations();
  const [currentBatch, setCurrentBatch] = useState<ProcessingBatch | null>(null);
  const [processing, setProcessing] = useState(false);
  const { enabled: contractsEnabled } = useFeatureGate('contracts');

  function parsePeriod(period: string) {
    // period format: YYYY-MM
    const [y, m] = period.split('-').map(Number);
    const start = new Date(Date.UTC(y, m - 1, 1));
    const end = new Date(Date.UTC(y, m, 0)); // last day of month
    return { start, end };
  }

  function daysBetweenInclusive(a: Date, b: Date) {
    const ms = 24 * 60 * 60 * 1000;
    return Math.floor((Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()) - Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate())) / ms) + 1;
  }

  function overlapDays(rangeA: { start: Date; end: Date }, rangeB: { start: Date; end: Date }) {
    const start = rangeA.start > rangeB.start ? rangeA.start : rangeB.start;
    const end = rangeA.end < rangeB.end ? rangeA.end : rangeB.end;
    if (end < start) return 0;
    return daysBetweenInclusive(start, end);
  }

  async function getContractBasePay(employeeId: string, period: string): Promise<number | null> {
    if (!contractsEnabled) return null;
    const { start, end } = parsePeriod(period);
    // Find contracts that overlap the month
    const { data, error } = await supabase
      .from('contracts' as any)
      .select('start_date, end_date, pay_type, rate')
      .eq('employee_id', employeeId)
      .in('status', ['active', 'suspended'])
      .lte('start_date', end.toISOString().slice(0, 10))
      .gte('end_date', start.toISOString().slice(0, 10));

    if (error) return null;
    const rows = ((data as unknown) as any[]) || [];
    if (rows.length === 0) return null;

    // Use the most recent by start_date
    const contract = [...rows].sort((a, b) => (a.start_date < b.start_date ? 1 : -1))[0] as any;
    const contractRange = {
      start: new Date(contract.start_date + 'T00:00:00Z'),
      end: new Date(contract.end_date + 'T00:00:00Z'),
    };
    const monthRange = { start, end };
    const od = overlapDays(monthRange, contractRange);
    if (od <= 0) return 0;

    const daysInMonth = daysBetweenInclusive(monthRange.start, monthRange.end);
    switch (contract.pay_type) {
      case 'monthly':
        return (contract.rate as number) * (od / daysInMonth);
      case 'daily':
        return (contract.rate as number) * od;
      case 'hourly':
        // Hourly requires timesheets; block for now by returning null.
        return null;
      default:
        return null;
    }
  }

  const createProcessingBatch = async (
    period: string,
    selectedEmployees: Employee[],
    options: any = {}
  ): Promise<string> => {
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('payroll_processing_batches')
      .insert({
        period,
        status: 'pending',
        total_employees: selectedEmployees.length,
        processed_employees: 0,
        failed_employees: 0,
        created_by: user.id,
        employee_selection: selectedEmployees.map(emp => emp.id),
        processing_options: options
      })
      .select()
      .single();

    if (error) throw error;
    return data.id;
  };

  const updateBatchStatus = async (
    batchId: string,
    updates: Partial<ProcessingBatch>
  ) => {
    const { error } = await supabase
      .from('payroll_processing_batches')
      .update(updates)
      .eq('id', batchId);

    if (error) throw error;
  };

  const processBulkPayroll = async (
    selectedEmployees: Employee[],
    period: string,
    options: {
      updateExisting?: boolean;
      validateOnly?: boolean;
      includeInactive?: boolean;
    } = {}
  ) => {
    if (!user) {
      toast({
        title: "Error",
        description: "User not authenticated",
        variant: "destructive",
      });
      return;
    }

    if (selectedEmployees.length === 0) {
      toast({
        title: "Error",
        description: "No employees selected for processing",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    let batchId: string;

    try {
      // Create processing batch
      batchId = await createProcessingBatch(period, selectedEmployees, options);
      
      // Update batch status to processing
      await updateBatchStatus(batchId, { status: 'processing' });
      
      // Check if payroll already exists for this period
      if (!options.updateExisting) {
        const { data: existingPayroll } = await supabase
          .from('payroll_calculations')
          .select('employee_id')
          .eq('period', period)
          .in('employee_id', selectedEmployees.map(emp => emp.id));

        if (existingPayroll && existingPayroll.length > 0) {
          const existingEmployeeIds = existingPayroll.map(p => p.employee_id);
          const conflictingEmployees = selectedEmployees.filter(emp => 
            existingEmployeeIds.includes(emp.id)
          );

          throw new Error(
            `Payroll already processed for ${conflictingEmployees.length} employees in ${period}. Enable "Update Existing" to overwrite.`
          );
        }
      }

      if (options.validateOnly) {
        toast({
          title: "Validation successful",
          description: `${selectedEmployees.length} employees ready for processing`,
        });
        await updateBatchStatus(batchId, { 
          status: 'completed',
          completed_at: new Date().toISOString()
        });
        return;
      }

      const calculations = [];
      let processedCount = 0;
      let failedCount = 0;
      const errors: any[] = [];

      // Process each employee
      for (const employee of selectedEmployees) {
        try {
          // Determine base pay: contracts (if enabled) or employee.salary
          let basePay = employee.salary;
          const contractPay = await getContractBasePay(employee.id, period);
          if (contractsEnabled) {
            if (contractPay === null) {
              throw new Error(`Contracts feature enabled: No payable contract for ${employee.firstName} ${employee.lastName} in ${period}`);
            }
            basePay = contractPay;
          }

          const totalAllowances = employee.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
          const totalDeductions = employee.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
          const payrollCalc = await calculatePayroll(basePay, totalAllowances, totalDeductions);

          // Prepare calculation data
          const calculationData = {
            employee_id: employee.id,
            period,
            gross_salary: payrollCalc.grossSalary,
            total_allowances: payrollCalc.totalAllowances,
            taxable_income: payrollCalc.taxableIncome,
            paye: payrollCalc.paye,
            napsa: payrollCalc.napsa,
            nhima: payrollCalc.nhima,
            total_deductions: payrollCalc.totalDeductions,
            net_salary: payrollCalc.netSalary
          };

          calculations.push(calculationData);
          
          // Update YTD summary
          await updateYTDSummary(employee.id, period, payrollCalc);
          
          processedCount++;
          
          // Update batch progress
          await updateBatchStatus(batchId, { processed_employees: processedCount });
          
        } catch (error) {
          console.error(`Error processing employee ${employee.firstName} ${employee.lastName}:`, error);
          failedCount++;
          errors.push({
            employee_id: employee.id,
            employee_name: `${employee.firstName} ${employee.lastName}`,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      // Delete existing calculations if updating
      if (options.updateExisting && calculations.length > 0) {
        const { error: deleteError } = await supabase
          .from('payroll_calculations')
          .delete()
          .eq('period', period)
          .in('employee_id', calculations.map(calc => calc.employee_id));

        if (deleteError) throw deleteError;
      }

      // Insert new calculations
      if (calculations.length > 0) {
        const { error: insertError } = await supabase
          .from('payroll_calculations')
          .insert(calculations);

        if (insertError) throw insertError;
      }

      // Update final batch status
      await updateBatchStatus(batchId, {
        status: failedCount > 0 ? 'completed' : 'completed',
        processed_employees: processedCount,
        failed_employees: failedCount,
        error_details: errors.length > 0 ? errors : null,
        completed_at: new Date().toISOString()
      });

      toast({
        title: "Bulk payroll processing completed",
        description: `Processed: ${processedCount}, Failed: ${failedCount}`,
        variant: failedCount > 0 ? "destructive" : "default"
      });

    } catch (error) {
      console.error('Bulk payroll processing error:', error);
      
      if (batchId!) {
        await updateBatchStatus(batchId, {
          status: 'failed',
          error_details: { error: error instanceof Error ? error.message : 'Unknown error' },
          completed_at: new Date().toISOString()
        });
      }

      toast({
        title: "Bulk processing failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
      setCurrentBatch(null);
    }
  };

  const getBatchHistory = async () => {
    if (!user) return [];

    const { data, error } = await supabase
      .from('payroll_processing_batches')
      .select('*')
      .eq('created_by', user.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error('Error fetching batch history:', error);
      return [];
    }

    return data || [];
  };

  return {
    currentBatch,
    processing,
    processBulkPayroll,
    getBatchHistory
  };
};
