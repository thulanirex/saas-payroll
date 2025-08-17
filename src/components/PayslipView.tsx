
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Employee } from '@/types/employee';
import { calculatePayroll } from '@/utils/zambianTax';
import { downloadPayslipPDF } from '@/utils/pdfGenerator';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { useLeave } from '@/hooks/useLeave';
import { usePayrollCalculations } from '@/hooks/usePayrollCalculations';
import { useYTDCalculations } from '@/hooks/useYTDCalculations';
import { useToast } from '@/hooks/use-toast';
import { calculateAllowanceAmount, calculateDeductionAmount, calculateTotalAllowances, calculateTotalDeductions, getEmployeeGrossSalary } from '@/utils/payrollCalculations';
import { Download, X, Calendar, TrendingUp, Building, User, CreditCard, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';

interface PayslipViewProps {
  employee: Employee;
  period: string;
  onClose: () => void;
}

export const PayslipView = ({ employee, period: initialPeriod, onClose }: PayslipViewProps) => {
  const { settings } = useGlobalSettings();
  const { leaveTypes, leaveRequests } = useLeave();
  const { payrollCalculations, getCalculationsForPeriod, isPayrollProcessedForPeriod } = usePayrollCalculations();
  const { getYTDSummaryForEmployee } = useYTDCalculations();
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState(initialPeriod);
  const [payrollData, setPayrollData] = useState<any>(null);
  const [ytdData, setYTDData] = useState<any>(null);

  // Generate available periods from payroll calculations
  const generateAvailablePeriods = () => {
    const periods = [...new Set(payrollCalculations.map(calc => calc.period))];
    return periods.sort((a, b) => {
      const dateA = new Date(a + ' 1');
      const dateB = new Date(b + ' 1');
      return dateB.getTime() - dateA.getTime(); // Most recent first
    });
  };

  const availablePeriods = generateAvailablePeriods();

  // Get saved payroll calculation for selected period
  const savedCalculation = getCalculationsForPeriod(selectedPeriod).find(
    calc => calc.employee_id === employee.id
  );

  // Calculate payroll data and get YTD data
  useEffect(() => {
    const getPayrollAndYTDData = async () => {
      if (savedCalculation) {
        // Use saved calculation from database
        setPayrollData({
          basicSalary: employee.salary, // Use employee's salary as basic salary
          grossSalary: savedCalculation.gross_salary,
          totalAllowances: savedCalculation.total_allowances,
          taxableIncome: savedCalculation.taxable_income,
          paye: savedCalculation.paye,
          napsa: savedCalculation.napsa,
          nhima: savedCalculation.nhima,
          totalDeductions: savedCalculation.total_deductions,
          netSalary: savedCalculation.net_salary
        });
      } else {
        // Fall back to calculation for current data
        const totalAllowances = calculateTotalAllowances(employee.allowances, employee.salary);
        const totalDeductions = calculateTotalDeductions(employee.deductions, employee.salary);
        const grossSalary = getEmployeeGrossSalary(employee);
        const calculation = await calculatePayroll(employee.salary, totalAllowances, totalDeductions);
        setPayrollData({
          ...calculation,
          basicSalary: employee.salary,
          grossSalary: grossSalary
        });
      }

      // Get YTD data for current year
      const currentYear = new Date().getFullYear();
      const ytdSummary = getYTDSummaryForEmployee(employee.id, currentYear);
      setYTDData(ytdSummary);
    };

    getPayrollAndYTDData();
  }, [selectedPeriod, savedCalculation, employee]);

  // Calculate leave taken in selected period
  const currentMonthLeave = leaveRequests.filter(req => {
    const reqDate = new Date(req.startDate);
    const [monthName, year] = selectedPeriod.split(' ');
    const monthIndex = new Date(`${monthName} 1, ${year}`).getMonth();
    return req.employeeId === employee.id && 
           req.status === 'approved' &&
           reqDate.getMonth() === monthIndex &&
           reqDate.getFullYear() === parseInt(year);
  });

  const totalLeaveDays = currentMonthLeave.reduce((total, req) => total + req.days, 0);

  const handleDownloadPDF = async () => {
    try {
      setDownloading(true);
      console.log('Starting payslip download for employee:', employee.firstName, employee.lastName);
      console.log('Period:', selectedPeriod);
      
      // Find template with better error handling
      let template = settings.payslipTemplates.find(t => t.id === settings.defaultTemplateId);
      
      if (!template && settings.payslipTemplates.length > 0) {
        console.log('Default template not found, using first available template');
        template = settings.payslipTemplates[0];
      }
      
      if (!template) {
        throw new Error('No payslip templates are available. Please configure templates in Settings.');
      }

      console.log('Using template:', template);
      
      // Pass leave data to PDF generator
      await downloadPayslipPDF(
        employee, 
        selectedPeriod, 
        template, 
        settings.companyInformation,
        leaveTypes,
        leaveRequests
      );

      toast({
        title: "Success",
        description: `Payslip for ${selectedPeriod} downloaded successfully.`,
      });
    } catch (error) {
      console.error('Error downloading payslip:', error);
      toast({
        title: "Error",
        description: `Failed to download payslip: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    } finally {
      setDownloading(false);
    }
  };

  const isPayrollProcessed = isPayrollProcessedForPeriod(selectedPeriod);

  if (!payrollData) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <Card className="max-w-2xl w-full bg-white">
          <CardContent className="text-center py-12">
            <div className="text-lg">Loading payroll data...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-3xl w-full max-h-[95vh] overflow-auto bg-white shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="h-6 w-6" />
              <CardTitle className="text-xl">Employee Payslip</CardTitle>
            </div>
            <div className="flex space-x-2">
              <Button 
                size="sm" 
                onClick={handleDownloadPDF} 
                disabled={downloading}
                className="bg-white text-blue-600 hover:bg-gray-100"
              >
                <Download className="h-4 w-4 mr-1" />
                {downloading ? 'Generating...' : 'Download PDF'}
              </Button>
              <Button size="sm" variant="outline" onClick={onClose} className="bg-white text-blue-600 hover:bg-gray-100">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6 p-6">
          {/* Period Selector */}
          <div className="bg-gray-50 p-4 rounded-lg border">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Pay Period:</span>
              </div>
              <div className="flex items-center space-x-4">
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-48 bg-white">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePeriods.map((period) => (
                      <SelectItem key={period} value={period}>
                        {period}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!isPayrollProcessed && (
                  <Badge variant="outline" className="text-orange-600 border-orange-300">
                    Draft Calculation
                  </Badge>
                )}
                {isPayrollProcessed && (
                  <Badge variant="default" className="bg-green-600">
                    ✓ Processed
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Company Header */}
          <div className="text-center bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-lg border">
            <div className="flex items-center justify-center mb-3">
              <Building className="h-8 w-8 text-blue-600 mr-3" />
              <h2 className="text-2xl font-bold text-gray-800">{settings.companyInformation.name}</h2>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>{settings.companyInformation.address}</p>
              <p>Phone: {settings.companyInformation.phone} | Email: {settings.companyInformation.email}</p>
              <p className="font-medium">{settings.companyInformation.taxNumber}</p>
            </div>
            <div className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded-full">
              <span className="font-semibold">Pay Period: {selectedPeriod}</span>
            </div>
          </div>

          {/* Employee Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="h-5 w-5 text-blue-600" />
                  Employee Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Name:</span>
                    <p className="font-semibold text-gray-800">{employee.firstName} {employee.lastName}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Employee ID:</span>
                    <p className="font-semibold text-gray-800">{employee.employeeNumber}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Position:</span>
                    <p className="text-gray-800">{employee.position}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Department:</span>
                    <p className="text-gray-800">{employee.department}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CreditCard className="h-5 w-5 text-green-600" />
                  Tax & Banking Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 gap-3 text-sm">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="font-medium text-gray-600">Tax Number:</span>
                      <p className="text-gray-800">{employee.taxNumber}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">NAPSA Number:</span>
                      <p className="text-gray-800">{employee.napsaNumber}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="font-medium text-gray-600">NHIMA Number:</span>
                      <p className="text-gray-800">{employee.nhimaNumber}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Bank Account:</span>
                      <p className="text-gray-800">{employee.bankAccount}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Earnings Section */}
          <Card className="border-l-4 border-l-emerald-500">
            <CardHeader className="bg-emerald-50">
              <CardTitle className="text-emerald-700">💰 Earnings</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-0">
                <div className="flex justify-between items-center p-4 border-b">
                  <span className="font-medium">Basic Salary</span>
                  <span className="font-bold text-emerald-600">ZMW {payrollData.basicSalary.toLocaleString()}</span>
                </div>
                {employee.allowances.map((allowance) => (
                  <div key={allowance.id} className="flex justify-between items-center p-4 border-b">
                    <span className="text-gray-700">
                      {allowance.name}
                      {allowance.type === 'percentage' && (
                        <span className="text-xs text-gray-500 ml-1">({allowance.amount}%)</span>
                      )}
                    </span>
                    <span className="font-medium text-emerald-600">
                      ZMW {calculateAllowanceAmount(allowance, payrollData.basicSalary).toLocaleString()}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-center p-4 bg-emerald-50 font-bold text-emerald-700">
                  <span className="text-lg">Total Gross Salary</span>
                  <span className="text-xl">ZMW {payrollData.grossSalary.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Deductions Section */}
          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="bg-red-50">
              <CardTitle className="text-red-700">📉 Deductions</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-0">
                <div className="flex justify-between items-center p-4 border-b">
                  <span className="font-medium">PAYE Tax</span>
                  <span className="font-medium text-red-600">ZMW {payrollData.paye.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-4 border-b">
                  <span className="font-medium">NHIMA (1%)</span>
                  <span className="font-medium text-red-600">ZMW {payrollData.nhima.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-4 border-b">
                  <span className="font-medium">NAPSA (5%)</span>
                  <span className="font-medium text-red-600">ZMW {payrollData.napsa.toLocaleString()}</span>
                </div>
                {employee.deductions.map((deduction) => (
                  <div key={deduction.id} className="flex justify-between items-center p-4 border-b">
                    <span className="text-gray-700">
                      {deduction.name}
                      {deduction.type === 'percentage' && (
                        <span className="text-xs text-gray-500 ml-1">({deduction.amount}%)</span>
                      )}
                    </span>
                    <span className="font-medium text-red-600">
                      ZMW {calculateDeductionAmount(deduction, payrollData.basicSalary).toLocaleString()}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-center p-4 bg-red-50 font-bold text-red-700">
                  <span className="text-lg">Total Deductions</span>
                  <span className="text-xl">ZMW {payrollData.totalDeductions.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Net Pay */}
          <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardContent className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-blue-800">Net Pay</h3>
                  <p className="text-blue-600">Amount to be paid</p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold text-blue-700">
                    ZMW {payrollData.netSalary.toLocaleString()}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* YTD Summary */}
          {ytdData && (
            <Card className="border-l-4 border-l-purple-500">
              <CardHeader className="bg-purple-50">
                <CardTitle className="text-purple-700 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Year-to-Date Summary {new Date().getFullYear()}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-sm text-green-600 font-medium">YTD Gross Pay</div>
                    <div className="text-lg font-bold text-green-700">ZMW {ytdData.ytd_gross_salary.toLocaleString()}</div>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded-lg">
                    <div className="text-sm text-red-600 font-medium">YTD PAYE</div>
                    <div className="text-lg font-bold text-red-700">ZMW {ytdData.ytd_paye.toLocaleString()}</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-600 font-medium">YTD Net Pay</div>
                    <div className="text-lg font-bold text-blue-700">ZMW {ytdData.ytd_net_salary.toLocaleString()}</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-sm text-orange-600 font-medium">YTD NAPSA</div>
                    <div className="text-lg font-bold text-orange-700">ZMW {ytdData.ytd_napsa.toLocaleString()}</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-sm text-purple-600 font-medium">YTD NHIMA</div>
                    <div className="text-lg font-bold text-purple-700">ZMW {ytdData.ytd_nhima.toLocaleString()}</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600 font-medium">Periods Processed</div>
                    <div className="text-lg font-bold text-gray-700">{ytdData.periods_processed}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Leave Information */}
          {settings.payslipTemplates.find(t => t.id === settings.defaultTemplateId)?.showLeaveInformation && (
            <Card className="border-l-4 border-l-yellow-500">
              <CardHeader className="bg-yellow-50">
                <CardTitle className="text-yellow-700">🏖️ Leave Information</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center p-3 bg-yellow-50 rounded-lg">
                    <div className="text-sm text-yellow-600 font-medium">Leave Taken This Period</div>
                    <div className="text-2xl font-bold text-yellow-700">{totalLeaveDays} days</div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-700">Leave Balance</div>
                    {leaveTypes.slice(0, 2).map((leaveType) => {
                      const usedDays = leaveRequests
                        .filter(req => 
                          req.employeeId === employee.id && 
                          req.leaveTypeId === leaveType.id && 
                          req.status === 'approved'
                        )
                        .reduce((total, req) => total + req.days, 0);
                      const remaining = leaveType.daysPerYear - usedDays;
                      
                      return (
                        <div key={leaveType.id} className="flex justify-between text-sm p-2 bg-white rounded border">
                          <span className="text-gray-700">{leaveType.name}:</span>
                          <span className="font-medium text-gray-800">{Math.max(0, remaining)} days</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tax Calculation Breakdown */}
          <Card className="border-l-4 border-l-gray-500">
            <CardHeader className="bg-gray-50">
              <CardTitle className="text-gray-700">📊 Tax Calculation Details</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white rounded border">
                  <span className="font-medium text-gray-700">Taxable Income</span>
                  <span className="font-bold text-gray-800">ZMW {payrollData.taxableIncome.toLocaleString()}</span>
                </div>
                <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded">
                  <p className="font-medium mb-1">Zambian Tax Bands Applied:</p>
                  <p>• 0% on income up to ZMW 4,800</p>
                  <p>• 20% on income from ZMW 4,800 to ZMW 8,900</p>
                  <p>• 30% on income from ZMW 8,900 to ZMW 15,600</p>
                  <p>• 37.5% on income above ZMW 15,600</p>
                </div>
                {savedCalculation && (
                  <div className="text-xs text-green-600 font-medium bg-green-50 p-2 rounded">
                    ✓ This data is from processed payroll for {selectedPeriod}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
};
