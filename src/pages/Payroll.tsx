
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEmployees } from '@/hooks/useEmployees';
import { usePayrollCalculations } from '@/hooks/usePayrollCalculations';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { calculatePayroll } from '@/utils/zambianTax';
import { downloadBulkPayslips } from '@/utils/pdfGenerator';
import { calculateTotalAllowances, calculateTotalDeductions, getEmployeeGrossSalary } from '@/utils/payrollCalculations';
import { Employee } from '@/types/employee';
import { Calendar, Download } from "lucide-react";
import PayrollPeriodSelector from '@/components/PayrollPeriodSelector';
import { BulkPayrollProcessor } from '@/components/BulkPayrollProcessor';
import { YTDReportsSection } from '@/components/YTDReportsSection';

const Payroll = () => {
  const { employees } = useEmployees();
  const { settings } = useGlobalSettings();
  const { savePayrollCalculations, isPayrollProcessedForPeriod, getCalculationsForPeriod } = usePayrollCalculations();
  const [processingPayroll, setProcessingPayroll] = useState(false);
  const [downloadingPayslips, setDownloadingPayslips] = useState(false);
  const [totals, setTotals] = useState({
    totalPayroll: 0,
    totalPAYE: 0,
    totalNAPSA: 0,
    totalNHIMA: 0
  });

  const getCurrentPeriod = () => {
    const now = new Date();
    return `${now.toLocaleString('default', { month: 'long' })} ${now.getFullYear()}`;
  };

  const [selectedPeriod, setSelectedPeriod] = useState(getCurrentPeriod());
  const payrollProcessed = isPayrollProcessedForPeriod(selectedPeriod);

  const calculateTotals = async () => {
    if (payrollProcessed) {
      // Use saved calculations from database
      const savedCalculations = getCalculationsForPeriod(selectedPeriod);
      const totalPayroll = savedCalculations.reduce((total, calc) => total + calc.net_salary, 0);
      const totalPAYE = savedCalculations.reduce((total, calc) => total + calc.paye, 0);
      const totalNAPSA = savedCalculations.reduce((total, calc) => total + calc.napsa, 0);
      const totalNHIMA = savedCalculations.reduce((total, calc) => total + calc.nhima, 0);
      
      setTotals({ totalPayroll, totalPAYE, totalNAPSA, totalNHIMA });
    } else {
      // Calculate on-the-fly
      let totalPayroll = 0;
      let totalPAYE = 0;
      let totalNAPSA = 0;
      let totalNHIMA = 0;
      
      for (const employee of employees) {
        const totalAllowances = calculateTotalAllowances(employee.allowances, employee.salary);
        const totalDeductions = calculateTotalDeductions(employee.deductions, employee.salary);
        const calculation = await calculatePayroll(employee.salary, totalAllowances, totalDeductions);
        totalPayroll += calculation.netSalary;
        totalPAYE += calculation.paye;
        totalNAPSA += calculation.napsa;
        totalNHIMA += calculation.nhima;
      }
      
      setTotals({ totalPayroll, totalPAYE, totalNAPSA, totalNHIMA });
    }
  };

  useEffect(() => {
    if (employees.length > 0) {
      calculateTotals();
    }
  }, [employees, selectedPeriod, payrollProcessed]);

  const handleProcessPayroll = async () => {
    setProcessingPayroll(true);
    try {
      await savePayrollCalculations(employees, selectedPeriod);
    } catch (error) {
      console.error('Error processing payroll:', error);
    } finally {
      setProcessingPayroll(false);
    }
  };

  const handleDownloadPayslips = async () => {
    try {
      setDownloadingPayslips(true);
      const template = settings.payslipTemplates.find(t => t.id === settings.defaultTemplateId) || settings.payslipTemplates[0];
      await downloadBulkPayslips(employees, selectedPeriod, template, settings.companyInformation);
    } catch (error) {
      console.error('Error downloading payslips:', error);
    } finally {
      setDownloadingPayslips(false);
    }
  };

  const handleProcessingComplete = () => {
    calculateTotals();
  };

  if (employees.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Payroll Processing</h2>
          <p className="text-gray-600 mt-2">Process monthly payroll and generate payslips</p>
        </div>
        
        <Card className="border border-gray-200">
          <CardContent className="text-center py-12 text-gray-500">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">No employees available</h3>
            <p className="mb-4">Add employees first to start processing payroll</p>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Add Employees
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Payroll Management</h2>
        <p className="text-gray-600 mt-2">Process payroll, manage YTD data, and generate comprehensive reports</p>
      </div>

      <Tabs defaultValue="processing" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="processing">Payroll Processing</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Processing</TabsTrigger>
          <TabsTrigger value="ytd">YTD Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="processing" className="space-y-6">
          <PayrollPeriodSelector
            selectedPeriod={selectedPeriod}
            onPeriodChange={setSelectedPeriod}
            isPayrollProcessed={payrollProcessed}
            onProcessPayroll={handleProcessPayroll}
            processingPayroll={processingPayroll}
          />

          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                Payroll for {selectedPeriod}
              </h3>
              <p className="text-gray-600">{employees.length} employees</p>
            </div>
            {payrollProcessed && (
              <div className="flex space-x-2">
                <Button onClick={handleDownloadPayslips} disabled={downloadingPayslips}>
                  <Download className="h-4 w-4 mr-2" />
                  {downloadingPayslips ? 'Generating...' : 'Download Payslips'}
                </Button>
              </div>
            )}
          </div>

          {/* Payroll Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Net Pay
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ZMW {totals.totalPayroll.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total PAYE
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  ZMW {totals.totalPAYE.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total NAPSA
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  ZMW {totals.totalNAPSA.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total NHIMA
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">
                  ZMW {totals.totalNHIMA.toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Employee Payroll Details */}
          <Card>
            <CardHeader>
              <CardTitle>Employee Payroll Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Employee</th>
                      <th className="text-right p-2">Basic Salary</th>
                      <th className="text-right p-2">Gross Salary</th>
                      <th className="text-right p-2">PAYE</th>
                      <th className="text-right p-2">NAPSA</th>
                      <th className="text-right p-2">NHIMA</th>
                      <th className="text-right p-2">Net Pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => {
                      return (
                        <EmployeePayrollRow key={employee.id} employee={employee} />
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk">
          <BulkPayrollProcessor 
            employees={employees}
            onProcessingComplete={handleProcessingComplete}
          />
        </TabsContent>

        <TabsContent value="ytd">
          <YTDReportsSection />
        </TabsContent>
      </Tabs>
    </div>
  );
};

const EmployeePayrollRow = ({ employee }: { employee: Employee }) => {
  const [calculation, setCalculation] = useState<any>(null);

  useEffect(() => {
    const calculateEmployeePayroll = async () => {
      const totalAllowances = calculateTotalAllowances(employee.allowances, employee.salary);
      const totalDeductions = calculateTotalDeductions(employee.deductions, employee.salary);
      const grossSalary = getEmployeeGrossSalary(employee);
      const calc = await calculatePayroll(employee.salary, totalAllowances, totalDeductions);
      setCalculation({ ...calc, grossSalary });
    };

    calculateEmployeePayroll();
  }, [employee]);

  if (!calculation) {
    return (
      <tr className="border-b">
        <td className="p-2" colSpan={7}>Loading...</td>
      </tr>
    );
  }

  return (
    <tr className="border-b">
      <td className="p-2">
        <div>
          <div className="font-medium">
            {employee.firstName} {employee.lastName}
          </div>
          <div className="text-sm text-gray-500">
            {employee.employeeNumber}
          </div>
        </div>
      </td>
      <td className="text-right p-2">
        ZMW {employee.salary.toLocaleString()}
      </td>
      <td className="text-right p-2">
        ZMW {calculation.grossSalary.toLocaleString()}
      </td>
      <td className="text-right p-2">
        ZMW {calculation.paye.toLocaleString()}
      </td>
      <td className="text-right p-2">
        ZMW {calculation.napsa.toLocaleString()}
      </td>
      <td className="text-right p-2">
        ZMW {calculation.nhima.toLocaleString()}
      </td>
      <td className="text-right p-2 font-medium">
        ZMW {calculation.netSalary.toLocaleString()}
      </td>
    </tr>
  );
};

export default Payroll;
