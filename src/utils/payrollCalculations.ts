
import { Employee, Allowance, Deduction } from '@/types/employee';

export const calculateAllowanceAmount = (allowance: Allowance, basicSalary: number): number => {
  if (allowance.type === 'percentage') {
    return (basicSalary * allowance.amount) / 100;
  }
  return allowance.amount;
};

export const calculateDeductionAmount = (deduction: Deduction, basicSalary: number): number => {
  if (deduction.type === 'percentage') {
    return (basicSalary * deduction.amount) / 100;
  }
  return deduction.amount;
};

export const calculateTotalAllowances = (allowances: Allowance[], basicSalary: number): number => {
  return allowances.reduce((total, allowance) => {
    return total + calculateAllowanceAmount(allowance, basicSalary);
  }, 0);
};

export const calculateTotalDeductions = (deductions: Deduction[], basicSalary: number): number => {
  return deductions.reduce((total, deduction) => {
    return total + calculateDeductionAmount(deduction, basicSalary);
  }, 0);
};

// New function to calculate gross salary properly
export const calculateGrossSalary = (basicSalary: number, allowances: Allowance[]): number => {
  const totalAllowances = calculateTotalAllowances(allowances, basicSalary);
  return basicSalary + totalAllowances;
};

// Helper function to get employee's gross salary
export const getEmployeeGrossSalary = (employee: Employee): number => {
  return calculateGrossSalary(employee.salary, employee.allowances);
};
