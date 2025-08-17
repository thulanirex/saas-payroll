
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Employee } from '@/types/employee';
import { useBulkPayrollProcessing } from '@/hooks/useBulkPayrollProcessing';
import { Users, Settings, Play, CheckCircle, Search, Calendar } from 'lucide-react';

interface BulkPayrollProcessorProps {
  employees: Employee[];
  onProcessingComplete: () => void;
}

export const BulkPayrollProcessor = ({ 
  employees, 
  onProcessingComplete 
}: BulkPayrollProcessorProps) => {
  const { processing, processBulkPayroll } = useBulkPayrollProcessing();
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [processingOptions, setProcessingOptions] = useState({
    updateExisting: false,
    validateOnly: false,
    includeInactive: false
  });

  // Generate period options for the last 12 months
  const generatePeriodOptions = () => {
    const periods = [];
    const currentDate = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthName = date.toLocaleString('default', { month: 'long' });
      const year = date.getFullYear();
      periods.push(`${monthName} ${year}`);
    }
    
    return periods;
  };

  const periodOptions = generatePeriodOptions();

  // Filter employees based on search term
  const filteredEmployees = employees.filter(employee => {
    const searchLower = searchTerm.toLowerCase();
    return (
      employee.firstName.toLowerCase().includes(searchLower) ||
      employee.lastName.toLowerCase().includes(searchLower) ||
      employee.employeeNumber.toLowerCase().includes(searchLower) ||
      employee.department.toLowerCase().includes(searchLower) ||
      employee.position.toLowerCase().includes(searchLower)
    );
  });

  const handleEmployeeSelection = (employeeId: string, checked: boolean) => {
    setSelectedEmployees(prev => 
      checked 
        ? [...prev, employeeId]
        : prev.filter(id => id !== employeeId)
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedEmployees(checked ? filteredEmployees.map(emp => emp.id) : []);
  };

  const getSelectedEmployeeObjects = () => {
    return employees.filter(emp => selectedEmployees.includes(emp.id));
  };

  const handleProcess = async () => {
    if (!selectedPeriod) {
      alert('Please select a payroll period');
      return;
    }

    const selectedEmployeeObjects = getSelectedEmployeeObjects();
    await processBulkPayroll(selectedEmployeeObjects, selectedPeriod, processingOptions);
    onProcessingComplete();
  };

  const selectedCount = selectedEmployees.length;
  const allFilteredSelected = filteredEmployees.length > 0 && selectedEmployees.length === filteredEmployees.length;

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Bulk Payroll Processing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Period Selection */}
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Payroll Period
          </h4>
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select payroll period" />
            </SelectTrigger>
            <SelectContent>
              {periodOptions.map((period) => (
                <SelectItem key={period} value={period}>
                  {period}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Processing Options */}
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Processing Options
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between space-x-2">
              <label htmlFor="updateExisting" className="text-sm font-medium">
                Update Existing Records
              </label>
              <Switch
                id="updateExisting"
                checked={processingOptions.updateExisting}
                onCheckedChange={(checked) => 
                  setProcessingOptions(prev => ({ ...prev, updateExisting: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <label htmlFor="validateOnly" className="text-sm font-medium">
                Validation Only
              </label>
              <Switch
                id="validateOnly"
                checked={processingOptions.validateOnly}
                onCheckedChange={(checked) => 
                  setProcessingOptions(prev => ({ ...prev, validateOnly: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <label htmlFor="includeInactive" className="text-sm font-medium">
                Include Inactive
              </label>
              <Switch
                id="includeInactive"
                checked={processingOptions.includeInactive}
                onCheckedChange={(checked) => 
                  setProcessingOptions(prev => ({ ...prev, includeInactive: checked }))
                }
              />
            </div>
          </div>
        </div>

        {/* Employee Search and Selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Select Employees</h4>
            <div className="flex items-center space-x-4">
              <Badge variant="outline">
                {selectedCount} of {filteredEmployees.length} selected
              </Badge>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="selectAll"
                  checked={allFilteredSelected}
                  onCheckedChange={handleSelectAll}
                />
                <label htmlFor="selectAll" className="text-sm">
                  Select All
                </label>
              </div>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search employees by name, number, department, or position..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="max-h-64 overflow-y-auto border rounded-lg p-4 space-y-2">
            {filteredEmployees.length === 0 ? (
              <div className="text-center text-gray-500 py-4">
                {searchTerm ? 'No employees found matching your search.' : 'No employees available.'}
              </div>
            ) : (
              filteredEmployees.map((employee) => (
                <div key={employee.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      checked={selectedEmployees.includes(employee.id)}
                      onCheckedChange={(checked) => 
                        handleEmployeeSelection(employee.id, checked as boolean)
                      }
                    />
                    <div>
                      <div className="font-medium">
                        {employee.firstName} {employee.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {employee.employeeNumber} • {employee.department} • {employee.position}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
                      {employee.status}
                    </Badge>
                    <span className="text-sm font-medium">
                      ZMW {employee.salary.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Processing Controls */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-gray-600">
            {selectedPeriod ? (
              <>Period: <span className="font-medium">{selectedPeriod}</span></>
            ) : (
              <span className="text-red-500">Please select a period</span>
            )}
          </div>
          <Button
            onClick={handleProcess}
            disabled={processing || selectedCount === 0 || !selectedPeriod}
            className="flex items-center gap-2"
          >
            {processing ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : processingOptions.validateOnly ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {processing ? 'Processing...' : processingOptions.validateOnly ? 'Validate' : 'Process Payroll'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
