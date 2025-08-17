import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmployees } from '@/hooks/useEmployees';
import { useLeave } from '@/hooks/useLeave';
import { useYTDCalculations } from '@/hooks/useYTDCalculations';
import { downloadBulkPayslips } from '@/utils/pdfGenerator';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { useToast } from '@/hooks/use-toast';
import { calculatePayroll } from '@/utils/zambianTax';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { FileDown, Calendar, Users, DollarSign, TrendingUp } from 'lucide-react';

const ReportsManager = () => {
  const { employees } = useEmployees();
  const { leaveRequests, leaveTypes } = useLeave();
  const { ytdSummaries, fetchYTDSummaries } = useYTDCalculations();
  const { settings } = useGlobalSettings();
  const { toast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [payrollSummary, setPayrollSummary] = useState({
    totalGross: 0,
    totalNet: 0,
    totalPaye: 0,
    totalNapsa: 0,
    totalNhima: 0
  });

  // Refresh YTD data when year changes
  useEffect(() => {
    if (selectedYear) {
      fetchYTDSummaries(parseInt(selectedYear));
    }
  }, [selectedYear, fetchYTDSummaries]);

  const getCurrentPeriod = () => {
    const now = new Date();
    return `${now.toLocaleString('default', { month: 'long' })} ${now.getFullYear()}`;
  };

  const calculatePayrollSummary = async () => {
    let totalGross = 0;
    let totalNet = 0;
    let totalPaye = 0;
    let totalNapsa = 0;
    let totalNhima = 0;

    for (const employee of employees) {
      const totalAllowances = employee.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
      const totalDeductions = employee.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
      const payrollCalc = await calculatePayroll(employee.salary, totalAllowances, totalDeductions);
      
      totalGross += payrollCalc.grossSalary + payrollCalc.totalAllowances;
      totalNet += payrollCalc.netSalary;
      totalPaye += payrollCalc.paye;
      totalNapsa += payrollCalc.napsa;
      totalNhima += payrollCalc.nhima;
    }

    setPayrollSummary({ totalGross, totalNet, totalPaye, totalNapsa, totalNhima });
  };

  useEffect(() => {
    if (employees.length > 0) {
      calculatePayrollSummary();
    }
  }, [employees]);

  const getDepartmentData = () => {
    const deptMap = new Map();
    employees.forEach(emp => {
      const dept = emp.department;
      if (!deptMap.has(dept)) {
        deptMap.set(dept, { name: dept, employees: 0, totalSalary: 0 });
      }
      const deptData = deptMap.get(dept);
      deptData.employees += 1;
      deptData.totalSalary += emp.salary;
    });
    return Array.from(deptMap.values());
  };

  const getLeaveData = () => {
    const currentYear = new Date().getFullYear();
    const currentYearRequests = leaveRequests.filter(req => 
      new Date(req.startDate).getFullYear() === currentYear
    );

    const leaveByType = leaveTypes.map(type => ({
      name: type.name,
      requests: currentYearRequests.filter(req => req.leaveTypeId === type.id).length,
      days: currentYearRequests
        .filter(req => req.leaveTypeId === type.id)
        .reduce((sum, req) => sum + req.days, 0),
      color: type.color
    }));

    return leaveByType;
  };

  const getYTDTrends = () => {
    const year = parseInt(selectedYear);
    const yearSummaries = ytdSummaries.filter(s => s.year === year);
    
    console.log('YTD Summaries for trends:', yearSummaries);
    
    return yearSummaries.map(summary => {
      const employee = employees.find(emp => emp.id === summary.employee_id);
      return {
        employee: employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown',
        ytdGross: summary.ytd_gross_salary,
        ytdNet: summary.ytd_net_salary,
        ytdPaye: summary.ytd_paye,
        periods: summary.periods_processed
      };
    });
  };

  // Calculate YTD totals for overview cards
  const getYTDTotals = () => {
    const year = parseInt(selectedYear);
    const yearSummaries = ytdSummaries.filter(s => s.year === year);
    
    console.log('YTD Summaries for totals:', yearSummaries);
    
    return {
      totalYTDGross: yearSummaries.reduce((sum, s) => sum + s.ytd_gross_salary, 0),
      totalYTDNet: yearSummaries.reduce((sum, s) => sum + s.ytd_net_salary, 0),
      totalYTDPaye: yearSummaries.reduce((sum, s) => sum + s.ytd_paye, 0),
      totalYTDNapsa: yearSummaries.reduce((sum, s) => sum + s.ytd_napsa, 0),
      totalYTDNhima: yearSummaries.reduce((sum, s) => sum + s.ytd_nhima, 0),
    };
  };

  const handleBulkDownload = () => {
    if (employees.length === 0) {
      toast({
        title: "No employees found",
        description: "Add employees first to generate payslips.",
        variant: "destructive"
      });
      return;
    }

    const template = settings.payslipTemplates.find(t => t.id === settings.defaultTemplateId) || settings.payslipTemplates[0];
    downloadBulkPayslips(employees, getCurrentPeriod(), template, settings.companyInformation);
    
    toast({
      title: "Bulk download started",
      description: `Downloading payslips for ${employees.length} employees...`,
    });
  };

  const generateYTDReport = async () => {
    const year = parseInt(selectedYear);
    const yearSummaries = ytdSummaries.filter(s => s.year === year);
    
    if (yearSummaries.length === 0) {
      toast({
        title: "No YTD data found",
        description: `No YTD data available for ${year}`,
        variant: "destructive"
      });
      return;
    }

    const csvData = [
      'Employee Name,Employee Number,Year,Periods Processed,YTD Gross,YTD Allowances,YTD Taxable Income,YTD PAYE,YTD NAPSA,YTD NHIMA,YTD Total Deductions,YTD Net Pay'
    ];

    yearSummaries.forEach(summary => {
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
    a.download = `ytd-report-${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "YTD Report generated",
      description: `YTD report for ${year} has been downloaded.`,
    });
  };

  const generatePayrollReport = async () => {
    const csvData = ['Employee,Position,Department,Gross Pay,Net Pay,PAYE,NAPSA,NHIMA'];
    
    for (const emp of employees) {
      const totalAllowances = emp.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
      const totalDeductions = emp.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
      const payrollCalc = await calculatePayroll(emp.salary, totalAllowances, totalDeductions);
      const gross = payrollCalc.grossSalary + payrollCalc.totalAllowances;
      csvData.push(`"${emp.firstName} ${emp.lastName}","${emp.position}","${emp.department}",${gross},${payrollCalc.netSalary},${payrollCalc.paye},${payrollCalc.napsa},${payrollCalc.nhima}`);
    }

    const csvContent = csvData.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payroll-report-${getCurrentPeriod().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Report generated",
      description: "Payroll report has been downloaded as CSV.",
    });
  };

  const generatePAYEReturns = async () => {
    if (employees.length === 0) {
      toast({
        title: "No employees found",
        description: "Add employees first to generate PAYE returns.",
        variant: "destructive"
      });
      return;
    }

    const csvData = [
      'Employee Number,Employee Name,Tax Number,Gross Taxable Income,PAYE Tax,Period'
    ];
    
    for (const emp of employees) {
      const totalAllowances = emp.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
      const totalDeductions = emp.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
      const payrollCalc = await calculatePayroll(emp.salary, totalAllowances, totalDeductions);
      
      csvData.push(
        `"${emp.employeeNumber}","${emp.firstName} ${emp.lastName}","${emp.taxNumber}",${payrollCalc.taxableIncome},${payrollCalc.paye},"${getCurrentPeriod()}"`
      );
    }

    const csvContent = csvData.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paye-returns-${getCurrentPeriod().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "PAYE Returns generated",
      description: "PAYE returns have been downloaded as CSV.",
    });
  };

  const generateNAPSASchedule = async () => {
    if (employees.length === 0) {
      toast({
        title: "No employees found",
        description: "Add employees first to generate NAPSA schedule.",
        variant: "destructive"
      });
      return;
    }

    const csvData = [
      'Employee Number,Employee Name,NAPSA Number,Gross Salary,NAPSA Contribution (5%),Period'
    ];
    
    for (const emp of employees) {
      const totalAllowances = emp.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
      const totalDeductions = emp.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
      const payrollCalc = await calculatePayroll(emp.salary, totalAllowances, totalDeductions);
      
      csvData.push(
        `"${emp.employeeNumber}","${emp.firstName} ${emp.lastName}","${emp.napsaNumber}",${payrollCalc.grossSalary},${payrollCalc.napsa},"${getCurrentPeriod()}"`
      );
    }

    const csvContent = csvData.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `napsa-schedule-${getCurrentPeriod().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "NAPSA Schedule generated",
      description: "NAPSA schedule has been downloaded as CSV.",
    });
  };

  const generateNHIMAReport = async () => {
    if (employees.length === 0) {
      toast({
        title: "No employees found",
        description: "Add employees first to generate NHIMA report.",
        variant: "destructive"
      });
      return;
    }

    const csvData = [
      'Employee Number,Employee Name,NHIMA Number,Gross Salary,NHIMA Contribution (1%),Period'
    ];
    
    for (const emp of employees) {
      const totalAllowances = emp.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
      const totalDeductions = emp.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
      const payrollCalc = await calculatePayroll(emp.salary, totalAllowances, totalDeductions);
      
      csvData.push(
        `"${emp.employeeNumber}","${emp.firstName} ${emp.lastName}","${emp.nhimaNumber}",${payrollCalc.grossSalary},${payrollCalc.nhima},"${getCurrentPeriod()}"`
      );
    }

    const csvContent = csvData.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nhima-report-${getCurrentPeriod().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "NHIMA Report generated",
      description: "NHIMA report has been downloaded as CSV.",
    });
  };

  const departmentData = getDepartmentData();
  const leaveData = getLeaveData();
  const ytdTrends = getYTDTrends();
  const ytdTotals = getYTDTotals();
  const years = Array.from(new Set(ytdSummaries.map(s => s.year))).sort((a, b) => b - a);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
        <div className="flex space-x-4">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current">Current Month</SelectItem>
              <SelectItem value="last">Last Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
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
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="ytd">YTD Analysis</TabsTrigger>
          <TabsTrigger value="leave">Leave & Absence</TabsTrigger>
          <TabsTrigger value="exports">Exports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{employees.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">YTD Gross Pay ({selectedYear})</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">ZMW {ytdTotals.totalYTDGross.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Year to date total</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">YTD Net Pay ({selectedYear})</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">ZMW {ytdTotals.totalYTDNet.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">After all deductions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Leave Requests</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{leaveRequests.length}</div>
              </CardContent>
            </Card>
          </div>

          {/* YTD Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">YTD PAYE ({selectedYear})</CardTitle>
                <DollarSign className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">ZMW {ytdTotals.totalYTDPaye.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Tax collected this year</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">YTD NAPSA ({selectedYear})</CardTitle>
                <DollarSign className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">ZMW {ytdTotals.totalYTDNapsa.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Pension contributions this year</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">YTD NHIMA ({selectedYear})</CardTitle>
                <DollarSign className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">ZMW {ytdTotals.totalYTDNhima.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Health insurance this year</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Department Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="employees" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Leave Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={leaveData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="requests"
                    >
                      {leaveData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payroll" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Current PAYE</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">ZMW {payrollSummary.totalPaye.toLocaleString()}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Current NAPSA</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">ZMW {payrollSummary.totalNapsa.toLocaleString()}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Current NHIMA</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">ZMW {payrollSummary.totalNhima.toLocaleString()}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Payroll Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button onClick={generatePayrollReport} className="w-full">
                  <FileDown className="h-4 w-4 mr-2" />
                  Generate Payroll Report (CSV)
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ytd" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>YTD Employee Comparison ({selectedYear})</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ytdTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="employee" 
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis />
                    <Tooltip formatter={(value) => `ZMW ${Number(value).toLocaleString()}`} />
                    <Bar dataKey="ytdGross" fill="#3B82F6" name="YTD Gross" />
                    <Bar dataKey="ytdNet" fill="#10B981" name="YTD Net" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>YTD Tax Analysis ({selectedYear})</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={ytdTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="employee" 
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis />
                    <Tooltip formatter={(value) => `ZMW ${Number(value).toLocaleString()}`} />
                    <Line type="monotone" dataKey="ytdPaye" stroke="#DC2626" name="YTD PAYE" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>YTD Export</CardTitle>
            </CardHeader>
            <CardContent>
              <Button onClick={generateYTDReport} className="w-full">
                <FileDown className="h-4 w-4 mr-2" />
                Export YTD Report ({selectedYear})
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leave" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Leave Requests by Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaveData.map((leave, index) => (
                    <div key={index} className="flex justify-between items-center p-3 border rounded">
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: leave.color }}></div>
                        <span>{leave.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{leave.requests} requests</div>
                        <div className="text-sm text-gray-500">{leave.days} days</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Leave Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaveRequests.slice(0, 5).map((request) => {
                    const employee = employees.find(emp => emp.id === request.employeeId);
                    const leaveType = leaveTypes.find(type => type.id === request.leaveTypeId);
                    return (
                      <div key={request.id} className="flex justify-between items-center p-3 border rounded">
                        <div>
                          <div className="font-medium">{employee?.firstName} {employee?.lastName}</div>
                          <div className="text-sm text-gray-500">{leaveType?.name}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm">{request.days} days</div>
                          <div className={`text-xs px-2 py-1 rounded ${
                            request.status === 'approved' ? 'bg-green-100 text-green-800' :
                            request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {request.status}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="exports" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Payroll Exports</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={handleBulkDownload} className="w-full">
                  <FileDown className="h-4 w-4 mr-2" />
                  Download All Payslips (PDF)
                </Button>
                <Button onClick={generatePayrollReport} variant="outline" className="w-full">
                  <FileDown className="h-4 w-4 mr-2" />
                  Export Payroll Summary (CSV)
                </Button>
                <Button onClick={generateYTDReport} variant="outline" className="w-full">
                  <FileDown className="h-4 w-4 mr-2" />
                  Export YTD Report (CSV)
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Reports</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={generatePAYEReturns} variant="outline" className="w-full">
                  <FileDown className="h-4 w-4 mr-2" />
                  PAYE Returns (CSV)
                </Button>
                <Button onClick={generateNAPSASchedule} variant="outline" className="w-full">
                  <FileDown className="h-4 w-4 mr-2" />
                  NAPSA Schedule (CSV)
                </Button>
                <Button onClick={generateNHIMAReport} variant="outline" className="w-full">
                  <FileDown className="h-4 w-4 mr-2" />
                  NHIMA Report (CSV)
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ReportsManager;
