import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { GlobalSettings, GlobalAllowance, GlobalDeduction, Department, JobTitle, PayslipTemplate, CompanyInformation } from '@/types/globalSettings';

// Default payslip templates that are always available
const getDefaultPayslipTemplates = (): PayslipTemplate[] => [
  {
    id: 'default-standard',
    name: 'Standard Template',
    type: 'standard',
    primaryColor: '#3b82f6',
    secondaryColor: '#e5f3ff',
    includeCompanyLogo: true,
    showTaxBreakdown: true,
    showLeaveInformation: true,
    headerStyle: 'modern'
  },
  {
    id: 'default-minimal',
    name: 'Minimal Template',
    type: 'minimal',
    primaryColor: '#6b7280',
    secondaryColor: '#f9fafb',
    includeCompanyLogo: false,
    showTaxBreakdown: false,
    showLeaveInformation: false,
    headerStyle: 'minimal'
  },
  {
    id: 'default-detailed',
    name: 'Detailed Template',
    type: 'detailed',
    primaryColor: '#059669',
    secondaryColor: '#ecfdf5',
    includeCompanyLogo: true,
    showTaxBreakdown: true,
    showLeaveInformation: true,
    headerStyle: 'classic'
  }
];

export const useGlobalSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [settings, setSettings] = useState<GlobalSettings>({
    allowances: [],
    deductions: [],
    departments: [],
    jobTitles: [],
    payslipTemplates: getDefaultPayslipTemplates(),
    companyInformation: {
      name: 'Your Company Name',
      address: 'Company Address, City, Country',
      phone: '+260 XXX XXXXXX',
      email: 'info@company.com',
      website: 'www.company.com',
      taxNumber: 'TPIN: XXXXXXXXX'
    },
    defaultTemplateId: 'default-standard'
  });
  const [loading, setLoading] = useState(true);

  // Fetch all global settings from database
  const fetchGlobalSettings = async () => {
    if (!user) return;

    try {
      setLoading(true);
      console.log('Fetching global settings for user:', user.id);

      // Fetch all data in parallel
      const [
        allowancesResult,
        deductionsResult,
        departmentsResult,
        jobTitlesResult,
        templatesResult,
        companyResult
      ] = await Promise.all([
        supabase.from('global_allowances').select('*').eq('user_id', user.id),
        supabase.from('global_deductions').select('*').eq('user_id', user.id),
        supabase.from('departments').select('*').eq('user_id', user.id),
        supabase.from('job_titles').select('*').eq('user_id', user.id),
        supabase.from('payslip_templates').select('*').eq('user_id', user.id),
        supabase.from('company_information').select('*').eq('user_id', user.id).maybeSingle()
      ]);

      console.log('Fetch results:', {
        allowances: allowancesResult.data,
        deductions: deductionsResult.data,
        departments: departmentsResult.data,
        jobTitles: jobTitlesResult.data,
        templates: templatesResult.data
      });

      // Check for errors
      if (allowancesResult.error) throw allowancesResult.error;
      if (deductionsResult.error) throw deductionsResult.error;
      if (departmentsResult.error) throw departmentsResult.error;
      if (jobTitlesResult.error) throw jobTitlesResult.error;
      if (templatesResult.error) throw templatesResult.error;
      if (companyResult.error) throw companyResult.error;

      // Transform database data to match interface
      const allowances: GlobalAllowance[] = allowancesResult.data?.map(item => ({
        id: item.id,
        name: item.name,
        defaultAmount: Number(item.default_amount),
        taxable: item.taxable,
        type: (item.type as 'fixed' | 'percentage') || 'fixed',
        category: item.category as any
      })) || [];

      const deductions: GlobalDeduction[] = deductionsResult.data?.map(item => ({
        id: item.id,
        name: item.name,
        defaultAmount: Number(item.default_amount),
        type: (item.type as 'fixed' | 'percentage') || 'fixed',
        category: item.category as any
      })) || [];

      const departments: Department[] = departmentsResult.data?.map(item => ({
        id: item.id,
        name: item.name,
        code: item.code,
        managerId: item.manager_id || undefined
      })) || [];

      const jobTitles: JobTitle[] = jobTitlesResult.data?.map(item => ({
        id: item.id,
        title: item.title,
        grade: item.grade,
        minSalary: Number(item.min_salary),
        maxSalary: Number(item.max_salary),
        departmentId: item.department_id || ''
      })) || [];

      // Add default job titles if none exist
      if (jobTitles.length === 0 && departments.length > 0) {
        const defaultJobTitles: JobTitle[] = [
          {
            id: '1',
            title: 'Manager',
            grade: 'M1',
            minSalary: 15000,
            maxSalary: 25000,
            departmentId: departments[0]?.id || ''
          },
          {
            id: '2',
            title: 'Senior Officer',
            grade: 'S1',
            minSalary: 10000,
            maxSalary: 15000,
            departmentId: departments[0]?.id || ''
          },
          {
            id: '3',
            title: 'Officer',
            grade: 'O1',
            minSalary: 6000,
            maxSalary: 10000,
            departmentId: departments[0]?.id || ''
          }
        ];
        jobTitles.push(...defaultJobTitles);
      }

      // Handle payslip templates - always include defaults
      const customTemplates: PayslipTemplate[] = templatesResult.data?.map(item => ({
        id: item.id,
        name: item.name,
        type: item.type as any,
        primaryColor: item.primary_color,
        secondaryColor: item.secondary_color,
        includeCompanyLogo: item.include_company_logo,
        showTaxBreakdown: item.show_tax_breakdown,
        showLeaveInformation: item.show_leave_information,
        headerStyle: item.header_style as any
      })) || [];

      // Merge custom templates with defaults, giving preference to custom templates
      const defaultTemplates = getDefaultPayslipTemplates();
      const allTemplates = [...defaultTemplates];
      
      // Add custom templates that don't conflict with default IDs
      customTemplates.forEach(customTemplate => {
        if (!allTemplates.some(t => t.id === customTemplate.id)) {
          allTemplates.push(customTemplate);
        }
      });

      const companyInformation: CompanyInformation = companyResult.data ? {
        name: companyResult.data.name,
        address: companyResult.data.address,
        phone: companyResult.data.phone,
        email: companyResult.data.email,
        website: companyResult.data.website,
        taxNumber: companyResult.data.tax_number,
        logo: companyResult.data.logo || undefined
      } : {
        name: 'Your Company Name',
        address: 'Company Address, City, Country',
        phone: '+260 XXX XXXXXX',
        email: 'info@company.com',
        website: 'www.company.com',
        taxNumber: 'TPIN: XXXXXXXXX'
      };

      // Ensure we have a valid default template ID
      const defaultTemplateId = companyResult.data?.default_template_id || 'default-standard';
      
      // Verify the default template ID exists in our templates
      const validDefaultTemplateId = allTemplates.some(t => t.id === defaultTemplateId) 
        ? defaultTemplateId 
        : allTemplates[0].id;

      const newSettings = {
        allowances,
        deductions,
        departments,
        jobTitles,
        payslipTemplates: allTemplates,
        companyInformation,
        defaultTemplateId: validDefaultTemplateId
      };

      console.log('Setting new settings:', newSettings);
      setSettings(newSettings);

    } catch (error) {
      console.error('Error fetching global settings:', error);
      
      // On error, ensure we still have default templates available
      setSettings(prev => ({
        ...prev,
        payslipTemplates: getDefaultPayslipTemplates(),
        defaultTemplateId: 'default-standard'
      }));
      
      toast({
        title: "Error",
        description: "Failed to load global settings, using defaults.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Update settings in database
  const updateSettings = async (newSettings: GlobalSettings) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      console.log('Updating global settings for user:', user.id, newSettings);

      // Process each section separately with better error handling
      
      // Update allowances
      if (newSettings.allowances.length > 0) {
        // First delete existing
        const { error: deleteAllowancesError } = await supabase
          .from('global_allowances')
          .delete()
          .eq('user_id', user.id);
        
        if (deleteAllowancesError) {
          console.error('Error deleting allowances:', deleteAllowancesError);
          throw deleteAllowancesError;
        }

        // Then insert new ones
        const { error: insertAllowancesError } = await supabase
          .from('global_allowances')
          .insert(
            newSettings.allowances.map(item => ({
              id: item.id,
              user_id: user.id,
              name: item.name,
              default_amount: item.defaultAmount,
              taxable: item.taxable,
              type: item.type,
              category: item.category
            }))
          );
        
        if (insertAllowancesError) {
          console.error('Error inserting allowances:', insertAllowancesError);
          throw insertAllowancesError;
        }
      } else {
        // Just delete if no allowances
        await supabase.from('global_allowances').delete().eq('user_id', user.id);
      }

      // Update deductions
      if (newSettings.deductions.length > 0) {
        await supabase.from('global_deductions').delete().eq('user_id', user.id);
        const { error: deductionsError } = await supabase.from('global_deductions').insert(
          newSettings.deductions.map(item => ({
            id: item.id,
            user_id: user.id,
            name: item.name,
            default_amount: item.defaultAmount,
            type: item.type,
            category: item.category
          }))
        );
        if (deductionsError) throw deductionsError;
      } else {
        await supabase.from('global_deductions').delete().eq('user_id', user.id);
      }

      // Update departments
      if (newSettings.departments.length > 0) {
        await supabase.from('departments').delete().eq('user_id', user.id);
        const { error: departmentsError } = await supabase.from('departments').insert(
          newSettings.departments.map(item => ({
            id: item.id,
            user_id: user.id,
            name: item.name,
            code: item.code,
            manager_id: item.managerId || null
          }))
        );
        if (departmentsError) {
          console.error('Error saving departments:', departmentsError);
          throw departmentsError;
        }
      } else {
        await supabase.from('departments').delete().eq('user_id', user.id);
      }

      // Update job titles
      if (newSettings.jobTitles.length > 0) {
        await supabase.from('job_titles').delete().eq('user_id', user.id);
        const { error: jobTitlesError } = await supabase.from('job_titles').insert(
          newSettings.jobTitles.map(item => ({
            id: item.id,
            user_id: user.id,
            title: item.title,
            grade: item.grade,
            min_salary: item.minSalary,
            max_salary: item.maxSalary,
            department_id: item.departmentId
          }))
        );
        if (jobTitlesError) throw jobTitlesError;
      } else {
        await supabase.from('job_titles').delete().eq('user_id', user.id);
      }

      // Update payslip templates - only save custom templates (not defaults)
      const customTemplates = newSettings.payslipTemplates.filter(t => !t.id.startsWith('default-'));
      
      if (customTemplates.length > 0) {
        await supabase.from('payslip_templates').delete().eq('user_id', user.id);
        const { error: templatesError } = await supabase.from('payslip_templates').insert(
          customTemplates.map(item => ({
            id: item.id,
            user_id: user.id,
            name: item.name,
            type: item.type,
            primary_color: item.primaryColor,
            secondary_color: item.secondaryColor,
            include_company_logo: item.includeCompanyLogo,
            show_tax_breakdown: item.showTaxBreakdown,
            show_leave_information: item.showLeaveInformation,
            header_style: item.headerStyle
          }))
        );
        if (templatesError) throw templatesError;
      } else {
        await supabase.from('payslip_templates').delete().eq('user_id', user.id);
      }

      setSettings(newSettings);
      console.log('Settings updated successfully');
      toast({
        title: "Settings Updated",
        description: "Global settings have been saved successfully.",
      });
    } catch (error) {
      console.error('Error updating global settings:', error);
      toast({
        title: "Error",
        description: `Failed to save settings: ${error.message}`,
        variant: "destructive",
      });
      throw error;
    }
  };

  // Update company information
  const updateCompanyInfo = async (companyInfo: CompanyInformation) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      console.log('Updating company info for user:', user.id, companyInfo);

      const { data, error } = await supabase.from('company_information').upsert({
        user_id: user.id,
        name: companyInfo.name,
        address: companyInfo.address,
        phone: companyInfo.phone,
        email: companyInfo.email,
        website: companyInfo.website,
        tax_number: companyInfo.taxNumber,
        logo: companyInfo.logo || null
      }, {
        onConflict: 'user_id'
      });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Company info updated successfully:', data);

      const newSettings = {
        ...settings,
        companyInformation: companyInfo
      };
      setSettings(newSettings);
      
    } catch (error) {
      console.error('Error updating company info:', error);
      throw error;
    }
  };

  // Set default template
  const setDefaultTemplate = async (templateId: string) => {
    if (!user) return;

    try {
      await supabase.from('company_information').upsert({
        user_id: user.id,
        default_template_id: templateId
      });

      const newSettings = {
        ...settings,
        defaultTemplateId: templateId
      };
      setSettings(newSettings);

      toast({
        title: "Default Template Updated",
        description: "Default payslip template has been set.",
      });
    } catch (error) {
      console.error('Error setting default template:', error);
      toast({
        title: "Error",
        description: "Failed to set default template.",
        variant: "destructive",
      });
    }
  };

  // Reset to defaults (this will trigger the default data insertion)
  const resetToDefaults = async () => {
    if (!user) return;

    try {
      // Delete all user data
      await Promise.all([
        supabase.from('global_allowances').delete().eq('user_id', user.id),
        supabase.from('global_deductions').delete().eq('user_id', user.id),
        supabase.from('departments').delete().eq('user_id', user.id),
        supabase.from('job_titles').delete().eq('user_id', user.id),
        supabase.from('payslip_templates').delete().eq('user_id', user.id),
        supabase.from('company_information').delete().eq('user_id', user.id)
      ]);

      // Re-fetch data (which will show defaults from the migration)
      await fetchGlobalSettings();

      toast({
        title: "Settings Reset",
        description: "Global settings have been reset to defaults.",
      });
    } catch (error) {
      console.error('Error resetting settings:', error);
      toast({
        title: "Error",
        description: "Failed to reset settings.",
        variant: "destructive",
      });
    }
  };

  // Load data when user changes
  useEffect(() => {
    if (user) {
      fetchGlobalSettings();
    }
  }, [user]);

  return {
    settings,
    loading,
    updateSettings,
    updateCompanyInfo,
    setDefaultTemplate,
    resetToDefaults,
    refetch: fetchGlobalSettings
  };
};
