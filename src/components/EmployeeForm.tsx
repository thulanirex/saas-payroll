import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Employee, Allowance, Deduction } from '@/types/employee';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { useEmployees } from '@/hooks/useEmployees';
import { Plus, Trash2, RefreshCw } from 'lucide-react';

interface EmployeeFormProps {
  employee?: Employee;
  onSubmit: (employee: Omit<Employee, 'id'>) => void;
  onCancel: () => void;
}

export const EmployeeForm = ({ employee, onSubmit, onCancel }: EmployeeFormProps) => {
  const { settings } = useGlobalSettings();
  const { employees } = useEmployees();
  const [formData, setFormData] = useState({
    employeeNumber: employee?.employeeNumber || '',
    firstName: employee?.firstName || '',
    lastName: employee?.lastName || '',
    email: employee?.email || '',
    phone: employee?.phone || '',
    position: employee?.position || '',
    department: employee?.department || '',
    salary: employee?.salary || '',
    startDate: employee?.startDate || '',
    bankAccount: employee?.bankAccount || '',
    taxNumber: employee?.taxNumber || '',
    napsaNumber: employee?.napsaNumber || '',
    nhimaNumber: employee?.nhimaNumber || '',
    status: employee?.status || 'active' as const,
    allowances: employee?.allowances || [],
    deductions: employee?.deductions || []
  });

  const generateEmployeeNumber = () => {
    // Use a default prefix if employeeNumberPrefix doesn't exist in settings
    const prefix = 'EMP'; // Default prefix since employeeNumberPrefix doesn't exist in GlobalSettings
    const existingNumbers = employees
      .filter(emp => emp.employeeNumber.startsWith(prefix))
      .map(emp => {
        const numberPart = emp.employeeNumber.replace(prefix, '');
        return parseInt(numberPart) || 0;
      });
    
    const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
    const paddedNumber = nextNumber.toString().padStart(4, '0');
    return `${prefix}${paddedNumber}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      salary: Number(formData.salary)
    });
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSalaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Remove any leading zeros except when the value is just "0"
    const cleanedValue = value === '0' ? '' : value.replace(/^0+/, '');
    setFormData(prev => ({ ...prev, salary: cleanedValue }));
  };

  const addAllowance = (globalAllowanceId?: string) => {
    let newAllowance: Allowance;
    
    if (globalAllowanceId) {
      const globalAllowance = settings.allowances.find(a => a.id === globalAllowanceId);
      if (globalAllowance) {
        newAllowance = {
          id: Date.now().toString(),
          name: globalAllowance.name,
          amount: globalAllowance.defaultAmount,
          taxable: globalAllowance.taxable,
          type: 'fixed'
        };
      } else {
        return;
      }
    } else {
      newAllowance = {
        id: Date.now().toString(),
        name: '',
        amount: 0,
        taxable: true,
        type: 'fixed'
      };
    }
    
    setFormData(prev => ({
      ...prev,
      allowances: [...prev.allowances, newAllowance]
    }));
  };

  const updateAllowance = (id: string, field: keyof Allowance, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      allowances: prev.allowances.map(allowance =>
        allowance.id === id ? { ...allowance, [field]: value } : allowance
      )
    }));
  };

  const removeAllowance = (id: string) => {
    setFormData(prev => ({
      ...prev,
      allowances: prev.allowances.filter(allowance => allowance.id !== id)
    }));
  };

  const addDeduction = (globalDeductionId?: string) => {
    let newDeduction: Deduction;
    
    if (globalDeductionId) {
      const globalDeduction = settings.deductions.find(d => d.id === globalDeductionId);
      if (globalDeduction) {
        newDeduction = {
          id: Date.now().toString(),
          name: globalDeduction.name,
          amount: globalDeduction.defaultAmount,
          type: 'fixed'
        };
      } else {
        return;
      }
    } else {
      newDeduction = {
        id: Date.now().toString(),
        name: '',
        amount: 0,
        type: 'fixed'
      };
    }
    
    setFormData(prev => ({
      ...prev,
      deductions: [...prev.deductions, newDeduction]
    }));
  };

  const updateDeduction = (id: string, field: keyof Deduction, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      deductions: prev.deductions.map(deduction =>
        deduction.id === id ? { ...deduction, [field]: value } : deduction
      )
    }));
  };

  const removeDeduction = (id: string) => {
    setFormData(prev => ({
      ...prev,
      deductions: prev.deductions.filter(deduction => deduction.id !== id)
    }));
  };

  const calculateAllowanceAmount = (allowance: Allowance) => {
    if (allowance.type === 'percentage') {
      return (Number(formData.salary) * allowance.amount) / 100;
    }
    return allowance.amount;
  };

  const calculateDeductionAmount = (deduction: Deduction) => {
    if (deduction.type === 'percentage') {
      return (Number(formData.salary) * deduction.amount) / 100;
    }
    return deduction.amount;
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{employee ? 'Edit Employee' : 'Add New Employee'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="employeeNumber">Employee Number</Label>
                <div className="flex space-x-2">
                  <Input
                    id="employeeNumber"
                    value={formData.employeeNumber}
                    onChange={(e) => handleChange('employeeNumber', e.target.value)}
                    placeholder="Enter employee number or generate automatically"
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleChange('employeeNumber', generateEmployeeNumber())}
                    title="Generate employee number"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="position">Position</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => handleChange('position', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="department">Department</Label>
                {settings.departments.length > 0 ? (
                  <Select value={formData.department} onValueChange={(value) => handleChange('department', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {settings.departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.name}>
                          {dept.name} ({dept.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => handleChange('department', e.target.value)}
                  />
                )}
              </div>
              <div>
                <Label htmlFor="salary">Monthly Salary (ZMW)</Label>
                <Input
                  id="salary"
                  type="number"
                  value={formData.salary}
                  onChange={handleSalaryChange}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div>
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleChange('startDate', e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Tax and Banking Information */}
          <div>
            <h3 className="text-lg font-medium mb-4">Tax & Banking Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bankAccount">Bank Account</Label>
                <Input
                  id="bankAccount"
                  value={formData.bankAccount}
                  onChange={(e) => handleChange('bankAccount', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="taxNumber">Tax Number (TPIN)</Label>
                <Input
                  id="taxNumber"
                  value={formData.taxNumber}
                  onChange={(e) => handleChange('taxNumber', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="napsaNumber">NAPSA Number</Label>
                <Input
                  id="napsaNumber"
                  value={formData.napsaNumber}
                  onChange={(e) => handleChange('napsaNumber', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="nhimaNumber">NHIMA Number</Label>
                <Input
                  id="nhimaNumber"
                  value={formData.nhimaNumber}
                  onChange={(e) => handleChange('nhimaNumber', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Allowances */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Allowances</h3>
              <div className="flex gap-2">
                {settings.allowances.length > 0 && (
                  <Select onValueChange={(value) => addAllowance(value)}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Add from templates" />
                    </SelectTrigger>
                    <SelectContent>
                      {settings.allowances.map((allowance) => (
                        <SelectItem key={allowance.id} value={allowance.id}>
                          {allowance.name} (ZMW {allowance.defaultAmount})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <Button type="button" onClick={() => addAllowance()} size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-1" />
                  Custom
                </Button>
              </div>
            </div>
            {formData.allowances.length === 0 ? (
              <p className="text-gray-500 text-sm">No allowances added yet</p>
            ) : (
              <div className="space-y-3">
                {formData.allowances.map((allowance) => (
                  <div key={allowance.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                    <div className="flex-1">
                      <Input
                        placeholder="Allowance name (e.g., Housing, Transport)"
                        value={allowance.name}
                        onChange={(e) => updateAllowance(allowance.id, 'name', e.target.value)}
                      />
                    </div>
                    <div className="w-24">
                      <Select 
                        value={allowance.type} 
                        onValueChange={(value) => updateAllowance(allowance.id, 'type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fixed">Fixed</SelectItem>
                          <SelectItem value="percentage">%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-32">
                      <Input
                        type="number"
                        placeholder={allowance.type === 'percentage' ? '% of basic' : 'Amount'}
                        value={allowance.amount}
                        onChange={(e) => updateAllowance(allowance.id, 'amount', Number(e.target.value))}
                      />
                      {allowance.type === 'percentage' && (
                        <div className="text-xs text-gray-500 mt-1">
                          = ZMW {calculateAllowanceAmount(allowance).toLocaleString()}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`taxable-${allowance.id}`}
                        checked={allowance.taxable}
                        onCheckedChange={(checked) => updateAllowance(allowance.id, 'taxable', checked)}
                      />
                      <Label htmlFor={`taxable-${allowance.id}`} className="text-sm">Taxable</Label>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeAllowance(allowance.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Deductions */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Deductions</h3>
              <div className="flex gap-2">
                {settings.deductions.length > 0 && (
                  <Select onValueChange={(value) => addDeduction(value)}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Add from templates" />
                    </SelectTrigger>
                    <SelectContent>
                      {settings.deductions.map((deduction) => (
                        <SelectItem key={deduction.id} value={deduction.id}>
                          {deduction.name} (ZMW {deduction.defaultAmount})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <Button type="button" onClick={() => addDeduction()} size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-1" />
                  Custom
                </Button>
              </div>
            </div>
            {formData.deductions.length === 0 ? (
              <p className="text-gray-500 text-sm">No deductions added yet</p>
            ) : (
              <div className="space-y-3">
                {formData.deductions.map((deduction) => (
                  <div key={deduction.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                    <div className="flex-1">
                      <Input
                        placeholder="Deduction name (e.g., Loan, Advance)"
                        value={deduction.name}
                        onChange={(e) => updateDeduction(deduction.id, 'name', e.target.value)}
                      />
                    </div>
                    <div className="w-24">
                      <Select 
                        value={deduction.type} 
                        onValueChange={(value) => updateDeduction(deduction.id, 'type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fixed">Fixed</SelectItem>
                          <SelectItem value="percentage">%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-32">
                      <Input
                        type="number"
                        placeholder={deduction.type === 'percentage' ? '% of basic' : 'Amount'}
                        value={deduction.amount}
                        onChange={(e) => updateDeduction(deduction.id, 'amount', Number(e.target.value))}
                      />
                      {deduction.type === 'percentage' && (
                        <div className="text-xs text-gray-500 mt-1">
                          = ZMW {calculateDeductionAmount(deduction).toLocaleString()}
                        </div>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeDeduction(deduction.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex space-x-4 pt-4">
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              {employee ? 'Update Employee' : 'Add Employee'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
