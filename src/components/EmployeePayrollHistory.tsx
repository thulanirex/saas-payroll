
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { useLeave } from '@/hooks/useLeave';
import { Employee } from '@/types/employee';
import { downloadPayslipPDF } from '@/utils/pdfGenerator';
import { Download, Calendar, DollarSign, FileText } from 'lucide-react';

interface PayrollRecord {
  id: string;
  period: string;
  gross_salary: number;
  total_allowances: number;
  taxable_income: number;
  paye: number;
  napsa: number;
  nhima: number;
  total_deductions: number;
  net_salary: number;
  created_at: string;
}

interface EmployeePayrollHistoryProps {
  employee: Employee;
}

export const EmployeePayrollHistory = ({ employee }: EmployeePayrollHistoryProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { settings } = useGlobalSettings();
  const { leaveTypes, leaveRequests } = useLeave();
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [downloadingPayslip, setDownloadingPayslip] = useState<string | null>(null);

  const fetchPayrollRecords = async () => {
    if (!user) return;

    try {
      setLoading(true);
      let query = supabase
        .from('payroll_calculations')
        .select('*')
        .eq('employee_id', employee.id)
        .order('created_at', { ascending: false });

      if (selectedYear !== 'all') {
        query = query.ilike('period', `%${selectedYear}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      setPayrollRecords(data || []);
    } catch (error) {
      console.error('Error fetching payroll records:', error);
      toast({
        title: "Error",
        description: "Failed to load payroll records.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getAvailableYears = () => {
    const years = new Set<string>();
    payrollRecords.forEach(record => {
      const year = record.period.split(' ')[1];
      if (year) years.add(year);
    });
    return Array.from(years).sort((a, b) => parseInt(b) - parseInt(a));
  };

  const downloadPayslip = async (period: string) => {
    try {
      setDownloadingPayslip(period);
      console.log('Starting payslip download for period:', period);
      
      const template = settings.payslipTemplates.find(t => t.id === settings.defaultTemplateId) || settings.payslipTemplates[0];
      
      if (!template) {
        throw new Error('No payslip template found');
      }

      await downloadPayslipPDF(
        employee, 
        period, 
        template, 
        settings.companyInformation,
        leaveTypes,
        leaveRequests
      );
      
      toast({
        title: "Success",
        description: `Payslip for ${period} downloaded successfully.`,
      });
    } catch (error) {
      console.error('Error downloading payslip:', error);
      toast({
        title: "Error",
        description: `Failed to download payslip: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    } finally {
      setDownloadingPayslip(null);
    }
  };

  useEffect(() => {
    fetchPayrollRecords();
  }, [employee.id, selectedYear, user]);

  const filteredRecords = selectedYear === 'all' 
    ? payrollRecords 
    : payrollRecords.filter(record => record.period.includes(selectedYear));

  const totalRecords = filteredRecords.length;
  const totalPaid = filteredRecords.reduce((sum, record) => sum + record.net_salary, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Payroll History
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {getAvailableYears().map(year => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading payroll records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">No payroll records found</h3>
            <p>No payroll has been processed for this employee yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-600">Total Periods</p>
                      <p className="text-xl font-bold">{totalRecords}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-600">Total Paid</p>
                      <p className="text-xl font-bold">ZMW {totalPaid.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-purple-500" />
                    <div>
                      <p className="text-sm text-gray-600">Average Pay</p>
                      <p className="text-xl font-bold">
                        ZMW {totalRecords > 0 ? Math.round(totalPaid / totalRecords).toLocaleString() : '0'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payroll Records Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Period</th>
                    <th className="text-right p-3">Gross Salary</th>
                    <th className="text-right p-3">Allowances</th>
                    <th className="text-right p-3">PAYE</th>
                    <th className="text-right p-3">NAPSA</th>
                    <th className="text-right p-3">NHIMA</th>
                    <th className="text-right p-3">Net Salary</th>
                    <th className="text-center p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => (
                    <tr key={record.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">
                        <div className="font-medium">{record.period}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(record.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="text-right p-3">
                        ZMW {record.gross_salary.toLocaleString()}
                      </td>
                      <td className="text-right p-3">
                        ZMW {record.total_allowances.toLocaleString()}
                      </td>
                      <td className="text-right p-3">
                        ZMW {record.paye.toLocaleString()}
                      </td>
                      <td className="text-right p-3">
                        ZMW {record.napsa.toLocaleString()}
                      </td>
                      <td className="text-right p-3">
                        ZMW {record.nhima.toLocaleString()}
                      </td>
                      <td className="text-right p-3 font-medium">
                        ZMW {record.net_salary.toLocaleString()}
                      </td>
                      <td className="text-center p-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadPayslip(record.period)}
                          disabled={downloadingPayslip === record.period}
                          className="flex items-center gap-1"
                        >
                          {downloadingPayslip === record.period ? (
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-600"></div>
                          ) : (
                            <Download className="h-3 w-3" />
                          )}
                          Payslip
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
