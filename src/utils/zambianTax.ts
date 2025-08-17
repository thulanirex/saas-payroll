import { TaxBand } from '@/types/employee';
import { supabase } from '@/integrations/supabase/client';

// Default Zambian PAYE tax bands (2024 rates)
export const DEFAULT_ZAMBIAN_TAX_BANDS: TaxBand[] = [
  { min: 0, max: 4800, rate: 0 }, // Tax-free threshold
  { min: 4800, max: 8900, rate: 20 },
  { min: 8900, max: 15600, rate: 30 },
  { min: 15600, max: null, rate: 37.5 } // 37.5% for income above ZMW 15,600
];

// Default statutory contribution settings for 2025
export const DEFAULT_STATUTORY_SETTINGS = {
  napsa: {
    employeeRate: 5.0, // 5%
    employerRate: 5.0, // 5%
    maxMonthlyContribution: 3416.40, // Combined ceiling
    maxEmployeeContribution: 1708.20, // Employee portion ceiling
    maxEmployerContribution: 1708.20 // Employer portion ceiling
  },
  nhima: {
    employeeRate: 1.0, // 1%
    employerRate: 1.0, // 1%
    maxMonthlyContribution: null // No ceiling currently
  },
  wcf: {
    employerRate: 1.0, // 1% - employer only
    maxMonthlyContribution: null // No ceiling currently
  }
};

const getTaxBands = async (): Promise<TaxBand[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return DEFAULT_ZAMBIAN_TAX_BANDS;
    }

    const { data, error } = await supabase
      .from('tax_settings')
      .select('setting_data')
      .eq('user_id', user.id)
      .eq('setting_type', 'paye_bands')
      .maybeSingle();

    if (error) {
      console.error('Error loading tax bands:', error);
      return DEFAULT_ZAMBIAN_TAX_BANDS;
    }

    if (data) {
      // Type assertion with validation
      const loadedBands = data.setting_data as unknown as TaxBand[];
      if (Array.isArray(loadedBands) && loadedBands.every(band => 
        typeof band.min === 'number' && 
        typeof band.rate === 'number' && 
        (band.max === null || typeof band.max === 'number')
      )) {
        return loadedBands;
      }
    }

    return DEFAULT_ZAMBIAN_TAX_BANDS;
  } catch (error) {
    console.error('Error loading tax bands:', error);
    return DEFAULT_ZAMBIAN_TAX_BANDS;
  }
};

const getStatutorySettings = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return DEFAULT_STATUTORY_SETTINGS;
    }

    const { data, error } = await supabase
      .from('tax_settings')
      .select('setting_data')
      .eq('user_id', user.id)
      .eq('setting_type', 'statutory_contributions')
      .maybeSingle();

    if (error) {
      console.error('Error loading statutory settings:', error);
      return DEFAULT_STATUTORY_SETTINGS;
    }

    if (data && data.setting_data && typeof data.setting_data === 'object') {
      return { ...DEFAULT_STATUTORY_SETTINGS, ...data.setting_data };
    }

    return DEFAULT_STATUTORY_SETTINGS;
  } catch (error) {
    console.error('Error loading statutory settings:', error);
    return DEFAULT_STATUTORY_SETTINGS;
  }
};

export const calculatePAYE = async (taxableIncome: number): Promise<number> => {
  const taxBands = await getTaxBands();
  let paye = 0;
  let remainingIncome = taxableIncome;

  for (const band of taxBands) {
    if (remainingIncome <= 0) break;

    const bandMin = band.min;
    const bandMax = band.max || Infinity;
    const bandWidth = bandMax - bandMin;
    const taxableInBand = Math.min(remainingIncome, bandWidth);

    if (taxableIncome > bandMin) {
      const actualTaxableInBand = Math.min(taxableInBand, taxableIncome - bandMin);
      paye += actualTaxableInBand * (band.rate / 100);
      remainingIncome -= actualTaxableInBand;
    }
  }

  return Math.round(paye * 100) / 100; // Round to 2 decimal places
};

export const calculateNHIMA = async (grossSalary: number): Promise<number> => {
  const settings = await getStatutorySettings();
  const contribution = grossSalary * (settings.nhima.employeeRate / 100);
  
  // Apply ceiling if set
  if (settings.nhima.maxMonthlyContribution) {
    return Math.min(contribution, settings.nhima.maxMonthlyContribution / 2); // Divide by 2 for employee portion
  }
  
  return Math.round(contribution * 100) / 100;
};

export const calculateNAPSA = async (grossSalary: number): Promise<number> => {
  const settings = await getStatutorySettings();
  const contribution = grossSalary * (settings.napsa.employeeRate / 100);
  
  // Apply ceiling - employee contribution is capped
  const maxContribution = settings.napsa.maxEmployeeContribution || (settings.napsa.maxMonthlyContribution / 2);
  
  return Math.min(Math.round(contribution * 100) / 100, maxContribution);
};

export const calculatePayroll = async (
  basicSalary: number,
  allowances: number,
  deductions: number
): Promise<{
  grossSalary: number;
  totalAllowances: number;
  taxableIncome: number;
  paye: number;
  nhima: number;
  napsa: number;
  totalDeductions: number;
  netSalary: number;
}> => {
  const totalAllowances = allowances;
  const grossSalary = basicSalary + totalAllowances; // Fixed: Gross = Basic + Allowances
  const taxableIncome = grossSalary; // Taxable income is based on gross salary
  
  const paye = await calculatePAYE(taxableIncome);
  const nhima = await calculateNHIMA(grossSalary);
  const napsa = await calculateNAPSA(grossSalary);
  
  const totalStatutoryDeductions = paye + nhima + napsa;
  const totalDeductions = totalStatutoryDeductions + deductions;
  const netSalary = grossSalary - totalDeductions;

  return {
    grossSalary,
    totalAllowances,
    taxableIncome,
    paye,
    nhima,
    napsa,
    totalDeductions,
    netSalary: Math.round(netSalary * 100) / 100
  };
};

// Export function to save statutory settings
export const saveStatutorySettings = async (settings: any) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('tax_settings')
      .upsert({
        user_id: user.id,
        setting_type: 'statutory_contributions',
        setting_data: settings,
        updated_at: new Date().toISOString()
      });

    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error('Error saving statutory settings:', error);
    throw error;
  }
};
