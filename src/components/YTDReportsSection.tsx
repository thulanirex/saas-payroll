
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useYTDCalculations, YTDSummary } from '@/hooks/useYTDCalculations';
import { useEmployees } from '@/hooks/useEmployees';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Download, Calendar, DollarSign } from 'lucide-react';

export const YTDReportsSection = () => {
  const { ytdSummaries, loading, fetchYTDSummaries } = useYTDCalculations();
  const { employees } = useEmployees();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');

  useEffect(() => {
    fetchYTDSummaries(parseInt(selectedYear));
  }, [selectedYear]);

  const getFilteredSummaries = () => {
    let filtered = ytdSummaries.filter(summary => summary.year === parseInt(selectedYear));
    
    if (selectedEmployee !== 'all') {
      filtered = filtered.filter(summary => summary.employee_id === selectedEmployee);
    }
    
    return filtered;
  };

  const getYTDTotals = () => {
    const filtered = getFilteredSummaries();
    return {
      totalGrossPay: filtered.reduce((sum, s) => sum + s.ytd_gross_salary, 0),
      totalNetPay: filtered.reduce((sum, s) => sum + s.ytd_net_salary, 0),
      totalPAYE: filtered.reduce((sum, s) => sum + s.ytd_paye, 0),
      totalNAPSA: filtered.reduce((sum, s) => sum + s.ytd_napsa, 0),
      totalNHIMA: filtered.reduce((sum, s) => sum + s.ytd_nhima, 0),
      totalEmployees: filtered.length,
      totalPeriodsProcessed: filtered.reduce((sum, s) => sum + s.periods_processed, 0)
    };
  };

  const getChartData = () => {
    const filtered = getFilteredSummaries();
    return filtered.map(summary => {
      const employee = employees.find(emp => emp.id === summary.employee_id);
      return {
        name: employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown',
        grossPay: summary.ytd_gross_salary,
        netPay: summary.ytd_net_salary,
        paye: summary.ytd_paye,
        napsa: summary.ytd_napsa,
        nhima: summary.ytd_nhima
      };
    });
  };

  const downloadYTDReport = () => {
    const filtered = getFilteredSummaries();
    const csvData = [
      'Employee Name,Employee ID,Year,Periods Processed,YTD Gross,YTD Allowances,YTD Taxable Income,YTD PAYE,YTD NAPSA,YTD NHIMA,YTD Total Deductions,YTD Net Pay'
    ];

    filtered.forEach(summary => {
      const employee = employees.find(emp => emp.id === summary.employee_id);
      const employeeName = employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown';
      const employeeNumber = employee?.employeeNumber || 'N/A';
      
      csvData.push([
        `"${employeeName}"`,
        `"${employeeNumber}"`,
        summary.year,
        summary.periods_processed,
        summary.ytd_gross_salary,
        summary.ytd_total_allowances,
        summary.ytd_taxable_income,
        summary.ytd_paye,
        summary.ytd_napsa,
        summary.ytd_nhima,
        summary.ytd_total_deductions,
        summary.ytd_net_salary
      ].join(','));
    });

    const csvContent = csvData.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ytd-report-${selectedYear}${selectedEmployee !== 'all' ? '-individual' : ''}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totals = getYTDTotals();
  const chartData = getChartData();
  const years = Array.from(new Set(ytdSummaries.map(s => s.year))).sort((a, b) => b - a);

  if (loading) {
    return <div>Loading YTD reports...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Year-to-Date Reports</h3>
        <div className="flex space-x-4">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map(year => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Employees" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Employees</SelectItem>
              {employees.map(employee => (
                <SelectItem key={employee.id} value={employee.id}>
                  {employee.firstName} {employee.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button onClick={downloadYTDReport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export YTD Report
          </Button>
        </div>
      </div>

      {/* YTD Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">YTD Gross Pay</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">ZMW {totals.totalGrossPay.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {totals.totalEmployees} employees
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">YTD Net Pay</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">ZMW {totals.totalNetPay.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              After all deductions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">YTD PAYE</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">ZMW {totals.totalPAYE.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Tax collected
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Periods Processed</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalPeriodsProcessed}</div>
            <p className="text-xs text-muted-foreground">
              Total payroll runs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* YTD Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>YTD Gross vs Net Pay by Employee</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis />
                <Tooltip formatter={(value) => `ZMW ${Number(value).toLocaleString()}`} />
                <Bar dataKey="grossPay" fill="#3B82F6" name="Gross Pay" />
                <Bar dataKey="netPay" fill="#10B981" name="Net Pay" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>YTD Tax Breakdown by Employee</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis />
                <Tooltip formatter={(value) => `ZMW ${Number(value).toLocaleString()}`} />
                <Bar dataKey="paye" fill="#DC2626" name="PAYE" />
                <Bar dataKey="napsa" fill="#F59E0B" name="NAPSA" />
                <Bar dataKey="nhima" fill="#8B5CF6" name="NHIMA" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* YTD Employee Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>YTD Employee Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Employee</th>
                  <th className="text-right p-2">Periods</th>
                  <th className="text-right p-2">YTD Gross</th>
                  <th className="text-right p-2">YTD PAYE</th>
                  <th className="text-right p-2">YTD NAPSA</th>
                  <th className="text-right p-2">YTD NHIMA</th>
                  <th className="text-right p-2">YTD Net</th>
                </tr>
              </thead>
              <tbody>
                {getFilteredSummaries().map((summary) => {
                  const employee = employees.find(emp => emp.id === summary.employee_id);
                  return (
                    <tr key={summary.id} className="border-b hover:bg-gray-50">
                      <td className="p-2">
                        <div>
                          <div className="font-medium">
                            {employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {employee?.employeeNumber || 'N/A'}
                          </div>
                        </div>
                      </td>
                      <td className="text-right p-2">
                        <Badge variant="outline">
                          {summary.periods_processed}
                        </Badge>
                      </td>
                      <td className="text-right p-2 font-medium">
                        ZMW {summary.ytd_gross_salary.toLocaleString()}
                      </td>
                      <td className="text-right p-2 text-red-600">
                        ZMW {summary.ytd_paye.toLocaleString()}
                      </td>
                      <td className="text-right p-2 text-orange-600">
                        ZMW {summary.ytd_napsa.toLocaleString()}
                      </td>
                      <td className="text-right p-2 text-purple-600">
                        ZMW {summary.ytd_nhima.toLocaleString()}
                      </td>
                      <td className="text-right p-2 font-bold text-green-600">
                        ZMW {summary.ytd_net_salary.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
