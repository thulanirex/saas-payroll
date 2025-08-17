
export interface Employee {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  salary: number;
  startDate: string;
  bankAccount: string;
  taxNumber: string;
  napsaNumber: string;
  nhimaNumber: string;
  status: 'active' | 'inactive';
  allowances: Allowance[];
  deductions: Deduction[];
}

export interface Allowance {
  id: string;
  name: string;
  amount: number;
  taxable: boolean;
  type: 'fixed' | 'percentage'; // New field
}

export interface Deduction {
  id: string;
  name: string;
  amount: number;
  type: 'fixed' | 'percentage'; // New field
}

export interface PayrollCalculation {
  employeeId: string;
  grossSalary: number;
  totalAllowances: number;
  taxableIncome: number;
  paye: number;
  nhima: number;
  napsa: number;
  totalDeductions: number;
  netSalary: number;
  period: string;
}

export interface TaxBand {
  min: number;
  max: number | null;
  rate: number;
}
