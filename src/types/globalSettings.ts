
export interface GlobalAllowance {
  id: string;
  name: string;
  defaultAmount: number;
  taxable: boolean;
  type: 'fixed' | 'percentage';
  category: 'transport' | 'housing' | 'medical' | 'meal' | 'other';
}

export interface GlobalDeduction {
  id: string;
  name: string;
  defaultAmount: number;
  type: 'fixed' | 'percentage';
  category: 'loan' | 'advance' | 'insurance' | 'other';
}

export interface Department {
  id: string;
  name: string;
  code: string;
  managerId?: string;
}

export interface JobTitle {
  id: string;
  title: string;
  grade: string;
  minSalary: number;
  maxSalary: number;
  departmentId: string;
}

export interface PayslipTemplate {
  id: string;
  name: string;
  type: 'standard' | 'minimal' | 'detailed';
  primaryColor: string;
  secondaryColor: string;
  includeCompanyLogo: boolean;
  showTaxBreakdown: boolean;
  showLeaveInformation: boolean;
  headerStyle: 'modern' | 'classic' | 'minimal';
}

export interface CompanyInformation {
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  taxNumber: string;
  logo?: string;
}

export interface GlobalSettings {
  allowances: GlobalAllowance[];
  deductions: GlobalDeduction[];
  departments: Department[];
  jobTitles: JobTitle[];
  payslipTemplates: PayslipTemplate[];
  companyInformation: CompanyInformation;
  defaultTemplateId: string;
}
