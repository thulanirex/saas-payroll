import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2 } from 'lucide-react';
import { GlobalAllowance, GlobalDeduction, Department, JobTitle, GlobalSettings } from '@/types/globalSettings';

// Helper function to generate UUID
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const GlobalSettingsManager = () => {
  const { settings, updateSettings } = useGlobalSettings();
  const { toast } = useToast();
  const [activeSubTab, setActiveSubTab] = useState("allowances");
  const [localSettings, setLocalSettings] = useState<GlobalSettings>(settings);
  const [hasChanges, setHasChanges] = useState(false);

  // Update local settings when global settings change
  useEffect(() => {
    console.log('Global settings changed:', settings);
    setLocalSettings(settings);
    setHasChanges(false);
  }, [settings]);

  const subTabs = [
    { value: "allowances", label: "Allowances" },
    { value: "deductions", label: "Deductions" },
    { value: "departments", label: "Departments" },
    { value: "job-titles", label: "Job Titles" },
    { value: "leave", label: "Leave Settings" }
  ];

  const addAllowance = () => {
    const newAllowance: GlobalAllowance = {
      id: generateUUID(),
      name: '',
      defaultAmount: 0,
      taxable: true,
      type: 'fixed',
      category: 'other'
    };
    setLocalSettings({
      ...localSettings,
      allowances: [...localSettings.allowances, newAllowance]
    });
    setHasChanges(true);
  };

  const updateAllowance = (id: string, field: keyof GlobalAllowance, value: any) => {
    const updatedAllowances = localSettings.allowances.map(allowance =>
      allowance.id === id ? { ...allowance, [field]: value } : allowance
    );
    setLocalSettings({ ...localSettings, allowances: updatedAllowances });
    setHasChanges(true);
  };

  const removeAllowance = (id: string) => {
    const updatedAllowances = localSettings.allowances.filter(allowance => allowance.id !== id);
    setLocalSettings({ ...localSettings, allowances: updatedAllowances });
    setHasChanges(true);
  };

  const addDeduction = () => {
    const newDeduction: GlobalDeduction = {
      id: generateUUID(),
      name: '',
      defaultAmount: 0,
      type: 'fixed',
      category: 'other'
    };
    setLocalSettings({
      ...localSettings,
      deductions: [...localSettings.deductions, newDeduction]
    });
    setHasChanges(true);
  };

  const updateDeduction = (id: string, field: keyof GlobalDeduction, value: any) => {
    const updatedDeductions = localSettings.deductions.map(deduction =>
      deduction.id === id ? { ...deduction, [field]: value } : deduction
    );
    setLocalSettings({ ...localSettings, deductions: updatedDeductions });
    setHasChanges(true);
  };

  const removeDeduction = (id: string) => {
    const updatedDeductions = localSettings.deductions.filter(deduction => deduction.id !== id);
    setLocalSettings({ ...localSettings, deductions: updatedDeductions });
    setHasChanges(true);
  };

  const addDepartment = () => {
    const newDepartment: Department = {
      id: generateUUID(),
      name: '',
      code: ''
    };
    setLocalSettings({
      ...localSettings,
      departments: [...localSettings.departments, newDepartment]
    });
    setHasChanges(true);
  };

  const updateDepartment = (id: string, field: keyof Department, value: string) => {
    const updatedDepartments = localSettings.departments.map(dept =>
      dept.id === id ? { ...dept, [field]: value } : dept
    );
    setLocalSettings({ ...localSettings, departments: updatedDepartments });
    setHasChanges(true);
  };

  const removeDepartment = (id: string) => {
    const updatedDepartments = localSettings.departments.filter(dept => dept.id !== id);
    setLocalSettings({ ...localSettings, departments: updatedDepartments });
    setHasChanges(true);
  };

  const addJobTitle = () => {
    const newJobTitle: JobTitle = {
      id: generateUUID(),
      title: '',
      grade: '',
      minSalary: 0,
      maxSalary: 0,
      departmentId: localSettings.departments.length > 0 ? localSettings.departments[0].id : ''
    };
    setLocalSettings({
      ...localSettings,
      jobTitles: [...localSettings.jobTitles, newJobTitle]
    });
    setHasChanges(true);
  };

  const updateJobTitle = (id: string, field: keyof JobTitle, value: any) => {
    const updatedJobTitles = localSettings.jobTitles.map(jobTitle =>
      jobTitle.id === id ? { ...jobTitle, [field]: value } : jobTitle
    );
    setLocalSettings({ ...localSettings, jobTitles: updatedJobTitles });
    setHasChanges(true);
  };

  const removeJobTitle = (id: string) => {
    const updatedJobTitles = localSettings.jobTitles.filter(jobTitle => jobTitle.id !== id);
    setLocalSettings({ ...localSettings, jobTitles: updatedJobTitles });
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      console.log('Saving settings:', localSettings);
      await updateSettings(localSettings);
      setHasChanges(false);
      toast({
        title: "Settings saved",
        description: "Global settings have been updated successfully.",
      });
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Mobile dropdown selector for subtabs */}
      <div className="block md:hidden mb-6">
        <Label htmlFor="subtab-select" className="block text-sm font-medium text-gray-700 mb-2">
          Select Global Setting
        </Label>
        <Select value={activeSubTab} onValueChange={setActiveSubTab}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a setting" />
          </SelectTrigger>
          <SelectContent>
            {subTabs.map((tab) => (
              <SelectItem key={tab.value} value={tab.value}>
                {tab.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs value={activeSubTab} onValueChange={setActiveSubTab} className="space-y-6">
        {/* Desktop tabs - hidden on mobile */}
        <TabsList className="hidden md:grid w-full grid-cols-5">
          {subTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="allowances">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Global Allowances</CardTitle>
                <Button onClick={addAllowance} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Allowance
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {localSettings.allowances.map((allowance) => (
                  <div key={allowance.id} className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 border rounded-lg">
                    <div>
                      <Label>Name</Label>
                      <Input
                        value={allowance.name}
                        onChange={(e) => updateAllowance(allowance.id, 'name', e.target.value)}
                        placeholder="Allowance name"
                      />
                    </div>
                    <div>
                      <Label>Type</Label>
                      <select
                        className="w-full p-2 border border-gray-300 rounded-md"
                        value={allowance.type}
                        onChange={(e) => updateAllowance(allowance.id, 'type', e.target.value)}
                      >
                        <option value="fixed">Fixed Amount</option>
                        <option value="percentage">Percentage</option>
                      </select>
                    </div>
                    <div>
                      <Label>Default {allowance.type === 'percentage' ? 'Percentage (%)' : 'Amount'}</Label>
                      <Input
                        type="number"
                        value={allowance.defaultAmount}
                        onChange={(e) => updateAllowance(allowance.id, 'defaultAmount', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label>Category</Label>
                      <select
                        className="w-full p-2 border border-gray-300 rounded-md"
                        value={allowance.category}
                        onChange={(e) => updateAllowance(allowance.id, 'category', e.target.value)}
                      >
                        <option value="transport">Transport</option>
                        <option value="housing">Housing</option>
                        <option value="medical">Medical</option>
                        <option value="meal">Meal</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={allowance.taxable}
                        onCheckedChange={(checked) => updateAllowance(allowance.id, 'taxable', checked)}
                      />
                      <Label>Taxable</Label>
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeAllowance(allowance.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deductions">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Global Deductions</CardTitle>
                <Button onClick={addDeduction} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Deduction
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {localSettings.deductions.map((deduction) => (
                  <div key={deduction.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 border rounded-lg">
                    <div>
                      <Label>Name</Label>
                      <Input
                        value={deduction.name}
                        onChange={(e) => updateDeduction(deduction.id, 'name', e.target.value)}
                        placeholder="Deduction name"
                      />
                    </div>
                    <div>
                      <Label>Type</Label>
                      <select
                        className="w-full p-2 border border-gray-300 rounded-md"
                        value={deduction.type}
                        onChange={(e) => updateDeduction(deduction.id, 'type', e.target.value)}
                      >
                        <option value="fixed">Fixed Amount</option>
                        <option value="percentage">Percentage</option>
                      </select>
                    </div>
                    <div>
                      <Label>Default {deduction.type === 'percentage' ? 'Percentage (%)' : 'Amount'}</Label>
                      <Input
                        type="number"
                        value={deduction.defaultAmount}
                        onChange={(e) => updateDeduction(deduction.id, 'defaultAmount', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label>Category</Label>
                      <select
                        className="w-full p-2 border border-gray-300 rounded-md"
                        value={deduction.category}
                        onChange={(e) => updateDeduction(deduction.id, 'category', e.target.value)}
                      >
                        <option value="loan">Loan</option>
                        <option value="advance">Advance</option>
                        <option value="insurance">Insurance</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeDeduction(deduction.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="departments">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Departments & Organization Structure</CardTitle>
                <Button onClick={addDepartment} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Department
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {localSettings.departments.map((department) => (
                  <div key={department.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg">
                    <div>
                      <Label>Department Name</Label>
                      <Input
                        value={department.name}
                        onChange={(e) => updateDepartment(department.id, 'name', e.target.value)}
                        placeholder="Department name"
                      />
                    </div>
                    <div>
                      <Label>Department Code</Label>
                      <Input
                        value={department.code}
                        onChange={(e) => updateDepartment(department.id, 'code', e.target.value)}
                        placeholder="e.g., HR, IT, FIN"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeDepartment(department.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="job-titles">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Job Titles & Grades</CardTitle>
                <Button onClick={addJobTitle} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Job Title
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {localSettings.jobTitles.map((jobTitle) => (
                  <div key={jobTitle.id} className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 border rounded-lg">
                    <div>
                      <Label>Job Title</Label>
                      <Input 
                        value={jobTitle.title} 
                        onChange={(e) => updateJobTitle(jobTitle.id, 'title', e.target.value)}
                        placeholder="Job title"
                      />
                    </div>
                    <div>
                      <Label>Grade</Label>
                      <Input 
                        value={jobTitle.grade} 
                        onChange={(e) => updateJobTitle(jobTitle.id, 'grade', e.target.value)}
                        placeholder="Grade"
                      />
                    </div>
                    <div>
                      <Label>Min Salary</Label>
                      <Input 
                        type="number"
                        value={jobTitle.minSalary} 
                        onChange={(e) => updateJobTitle(jobTitle.id, 'minSalary', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label>Max Salary</Label>
                      <Input 
                        type="number"
                        value={jobTitle.maxSalary} 
                        onChange={(e) => updateJobTitle(jobTitle.id, 'maxSalary', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label>Department</Label>
                      <Select 
                        value={jobTitle.departmentId} 
                        onValueChange={(value) => updateJobTitle(jobTitle.id, 'departmentId', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          {localSettings.departments.map((dept) => (
                            <SelectItem key={dept.id} value={dept.id}>
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeJobTitle(jobTitle.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leave">
          <Card>
            <CardHeader>
              <CardTitle>Leave Management Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-4">General Leave Settings</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="leave-year">Leave Year Start</Label>
                    <select id="leave-year" className="w-full p-2 border border-gray-300 rounded-md">
                      <option value="january">January</option>
                      <option value="april">April</option>
                      <option value="july">July</option>
                      <option value="october">October</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="max-advance">Max Days in Advance</Label>
                    <Input id="max-advance" type="number" defaultValue="365" />
                    <p className="text-xs text-gray-500 mt-1">How far ahead can employees book leave</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-4">Leave Approval Settings</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="auto-approve" />
                    <Label htmlFor="auto-approve">Auto-approve leave requests under 3 days</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="manager-approval" defaultChecked />
                    <Label htmlFor="manager-approval">Require manager approval for all leave</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="hr-approval" />
                    <Label htmlFor="hr-approval">Require HR approval for leave over 5 days</Label>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-4">Public Holidays</h4>
                <div className="space-y-2">
                  <Input placeholder="New Year's Day - 01/01" />
                  <Input placeholder="Human Rights Day - 03/21" />
                  <Input placeholder="Good Friday - Variable" />
                  <Input placeholder="Easter Monday - Variable" />
                  <Input placeholder="Labour Day - 05/01" />
                  <Input placeholder="Africa Day - 05/25" />
                  <Input placeholder="Heroes Day - 07/01" />
                  <Input placeholder="Unity Day - 07/02" />
                  <Input placeholder="Farmers Day - 08/01" />
                  <Input placeholder="Independence Day - 10/24" />
                  <Input placeholder="Christmas Day - 12/25" />
                  <Button size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Holiday
                  </Button>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-4">Leave Accrual Settings</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="accrual-method">Accrual Method</Label>
                    <select id="accrual-method" className="w-full p-2 border border-gray-300 rounded-md">
                      <option value="annual">Annual Allocation</option>
                      <option value="monthly">Monthly Accrual</option>
                      <option value="weekly">Weekly Accrual</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="probation">Probation Period (months)</Label>
                    <Input id="probation" type="number" defaultValue="3" />
                    <p className="text-xs text-gray-500 mt-1">No leave during probation</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end space-x-2">
        {hasChanges && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-amber-600">You have unsaved changes</span>
            <Button 
              variant="outline" 
              onClick={() => {
                setLocalSettings(settings);
                setHasChanges(false);
              }}
            >
              Cancel
            </Button>
          </div>
        )}
        <Button 
          onClick={handleSave} 
          className="bg-blue-600 hover:bg-blue-700"
          disabled={!hasChanges}
        >
          Save All Settings
        </Button>
      </div>
    </div>
  );
};
