
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Employee } from '@/types/employee';

export const useEmployees = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch employees from database
  const fetchEmployees = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('employees')
        .select(`
          *,
          allowances(*),
          deductions(*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedEmployees: Employee[] = data?.map(emp => ({
        id: emp.id,
        employeeNumber: emp.employee_number,
        firstName: emp.first_name,
        lastName: emp.last_name,
        email: emp.email,
        phone: emp.phone,
        position: emp.position,
        department: emp.department,
        salary: Number(emp.salary),
        startDate: emp.start_date,
        bankAccount: emp.bank_account,
        taxNumber: emp.tax_number,
        napsaNumber: emp.napsa_number,
        nhimaNumber: emp.nhima_number,
        status: emp.status as 'active' | 'inactive',
        allowances: emp.allowances?.map((a: any) => ({
          id: a.id,
          name: a.name,
          amount: Number(a.amount),
          taxable: a.taxable,
          type: a.type || 'fixed' // Default to 'fixed' for backward compatibility
        })) || [],
        deductions: emp.deductions?.map((d: any) => ({
          id: d.id,
          name: d.name,
          amount: Number(d.amount),
          type: d.type || 'fixed' // Default to 'fixed' for backward compatibility
        })) || []
      })) || [];

      setEmployees(transformedEmployees);
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast({
        title: "Error",
        description: "Failed to load employees.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Add new employee with allowances and deductions
  const addEmployee = async (employeeData: Omit<Employee, 'id'>) => {
    if (!user) return;

    try {
      // First, create the employee
      const { data: employee, error: employeeError } = await supabase
        .from('employees')
        .insert({
          user_id: user.id,
          employee_number: employeeData.employeeNumber,
          first_name: employeeData.firstName,
          last_name: employeeData.lastName,
          email: employeeData.email,
          phone: employeeData.phone,
          position: employeeData.position,
          department: employeeData.department,
          salary: employeeData.salary,
          start_date: employeeData.startDate,
          bank_account: employeeData.bankAccount,
          tax_number: employeeData.taxNumber,
          napsa_number: employeeData.napsaNumber,
          nhima_number: employeeData.nhimaNumber,
          status: employeeData.status
        })
        .select()
        .single();

      if (employeeError) throw employeeError;

      // Then add allowances if any
      if (employeeData.allowances.length > 0) {
        const allowancesToInsert = employeeData.allowances.map(allowance => ({
          employee_id: employee.id,
          name: allowance.name,
          amount: allowance.amount,
          taxable: allowance.taxable,
          type: allowance.type
        }));

        const { error: allowancesError } = await supabase
          .from('allowances')
          .insert(allowancesToInsert);

        if (allowancesError) throw allowancesError;
      }

      // Then add deductions if any
      if (employeeData.deductions.length > 0) {
        const deductionsToInsert = employeeData.deductions.map(deduction => ({
          employee_id: employee.id,
          name: deduction.name,
          amount: deduction.amount,
          type: deduction.type
        }));

        const { error: deductionsError } = await supabase
          .from('deductions')
          .insert(deductionsToInsert);

        if (deductionsError) throw deductionsError;
      }

      toast({
        title: "Employee added",
        description: `${employeeData.firstName} ${employeeData.lastName} has been added successfully.`,
      });

      // Refresh employees list
      await fetchEmployees();
    } catch (error) {
      console.error('Error adding employee:', error);
      toast({
        title: "Error",
        description: "Failed to add employee.",
        variant: "destructive",
      });
    }
  };

  // Update employee with allowances and deductions
  const updateEmployee = async (id: string, employeeData: Partial<Employee>) => {
    if (!user) return;

    try {
      // Update employee basic info
      const { error: employeeError } = await supabase
        .from('employees')
        .update({
          employee_number: employeeData.employeeNumber,
          first_name: employeeData.firstName,
          last_name: employeeData.lastName,
          email: employeeData.email,
          phone: employeeData.phone,
          position: employeeData.position,
          department: employeeData.department,
          salary: employeeData.salary,
          start_date: employeeData.startDate,
          bank_account: employeeData.bankAccount,
          tax_number: employeeData.taxNumber,
          napsa_number: employeeData.napsaNumber,
          nhima_number: employeeData.nhimaNumber,
          status: employeeData.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (employeeError) throw employeeError;

      // Update allowances if provided
      if (employeeData.allowances) {
        // Delete existing allowances
        await supabase
          .from('allowances')
          .delete()
          .eq('employee_id', id);

        // Insert new allowances
        if (employeeData.allowances.length > 0) {
          const allowancesToInsert = employeeData.allowances.map(allowance => ({
            employee_id: id,
            name: allowance.name,
            amount: allowance.amount,
            taxable: allowance.taxable,
            type: allowance.type
          }));

          const { error: allowancesError } = await supabase
            .from('allowances')
            .insert(allowancesToInsert);

          if (allowancesError) throw allowancesError;
        }
      }

      // Update deductions if provided
      if (employeeData.deductions) {
        // Delete existing deductions
        await supabase
          .from('deductions')
          .delete()
          .eq('employee_id', id);

        // Insert new deductions
        if (employeeData.deductions.length > 0) {
          const deductionsToInsert = employeeData.deductions.map(deduction => ({
            employee_id: id,
            name: deduction.name,
            amount: deduction.amount,
            type: deduction.type
          }));

          const { error: deductionsError } = await supabase
            .from('deductions')
            .insert(deductionsToInsert);

          if (deductionsError) throw deductionsError;
        }
      }

      toast({
        title: "Employee updated",
        description: "Employee information has been updated successfully.",
      });

      // Refresh employees list
      await fetchEmployees();
    } catch (error) {
      console.error('Error updating employee:', error);
      toast({
        title: "Error",
        description: "Failed to update employee.",
        variant: "destructive",
      });
    }
  };

  // Delete employee
  const deleteEmployee = async (id: string) => {
    if (!user) return;

    try {
      // Delete allowances first (due to foreign key constraint)
      await supabase
        .from('allowances')
        .delete()
        .eq('employee_id', id);

      // Delete deductions
      await supabase
        .from('deductions')
        .delete()
        .eq('employee_id', id);

      // Delete employee
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Employee deleted",
        description: "Employee has been removed successfully.",
      });

      // Refresh employees list
      await fetchEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast({
        title: "Error",
        description: "Failed to delete employee.",
        variant: "destructive",
      });
    }
  };

  // Load employees when user changes
  useEffect(() => {
    if (user) {
      fetchEmployees();
    }
  }, [user]);

  return {
    employees,
    loading,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    refetch: fetchEmployees
  };
};
