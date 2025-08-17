
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, FileText, List, ListCheck, Settings } from "lucide-react";
import { useEmployees } from "@/hooks/useEmployees";
import { usePayrollCalculations } from "@/hooks/usePayrollCalculations";
import { useNavigate } from "react-router-dom";

export function Dashboard() {
  const navigate = useNavigate();
  const { employees, loading: employeesLoading } = useEmployees();
  const { payrollCalculations, loading: payrollLoading } = usePayrollCalculations();

  // Calculate current month's payroll total
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
  const currentMonthPayroll = payrollCalculations
    .filter(calc => calc.period.startsWith(currentMonth))
    .reduce((total, calc) => total + calc.net_salary, 0);

  // Count pending approvals (could be leave requests or other pending items)
  const pendingApprovals = 0; // This would come from leave management or other approval systems

  // Count generated reports (based on payroll calculations)
  const generatedReports = payrollCalculations.length;

  const stats = [
    {
      title: "Total Employees",
      value: employeesLoading ? "..." : employees.length.toString(),
      icon: List,
      color: "text-blue-600",
      bgColor: "bg-blue-100"
    },
    {
      title: "This Month's Payroll",
      value: payrollLoading ? "..." : `ZMW ${currentMonthPayroll.toLocaleString()}`,
      icon: Calendar,
      color: "text-green-600",
      bgColor: "bg-green-100"
    },
    {
      title: "Pending Approvals",
      value: pendingApprovals.toString(),
      icon: ListCheck,
      color: "text-orange-600",
      bgColor: "bg-orange-100"
    },
    {
      title: "Generated Reports",
      value: generatedReports.toString(),
      icon: FileText,
      color: "text-purple-600",
      bgColor: "bg-purple-100"
    }
  ];

  const handleAddEmployee = () => {
    navigate('/employees');
  };

  const handleConfigureSettings = () => {
    navigate('/settings');
  };

  const handleProcessPayroll = () => {
    navigate('/payroll');
  };

  const handleGeneratePayslips = () => {
    navigate('/reports');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome to the FRA Payroll System
        </h2>
        <p className="text-gray-600 mb-4">
          Streamline your payroll processes with automated PAYE, NHIMA, and NAPSA calculations.
        </p>
        <div className="flex space-x-4">
          <Button 
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleAddEmployee}
          >
            Add First Employee
          </Button>
          <Button 
            variant="outline"
            onClick={handleConfigureSettings}
          >
            Configure Company Settings
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="border border-gray-200 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={handleAddEmployee}
            >
              <List className="h-4 w-4 mr-2" />
              Add New Employee
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={handleProcessPayroll}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Process Monthly Payroll
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={handleGeneratePayslips}
            >
              <FileText className="h-4 w-4 mr-2" />
              Generate Payslips
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={handleConfigureSettings}
            >
              <Settings className="h-4 w-4 mr-2" />
              Company Settings
            </Button>
          </CardContent>
        </Card>

        <Card className="border border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {payrollCalculations.length > 0 ? (
              <div className="space-y-2">
                {payrollCalculations.slice(0, 3).map((calc, index) => (
                  <div key={index} className="text-sm text-gray-600 border-b pb-2">
                    <p className="font-medium">Payroll processed for {calc.period}</p>
                    <p className="text-xs text-gray-500">Net salary: ZMW {calc.net_salary.toLocaleString()}</p>
                  </div>
                ))}
                {payrollCalculations.length > 3 && (
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-sm"
                    onClick={() => navigate('/reports')}
                  >
                    View all reports
                  </Button>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No recent activity</p>
                <p className="text-sm">Start by adding your first employee</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Zambian Tax Information */}
      <Card className="border border-gray-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-blue-900">
            Zambian Tax Compliance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <h4 className="font-medium text-blue-900">PAYE</h4>
              <p className="text-sm text-blue-700">Pay As You Earn Tax</p>
            </div>
            <div className="text-center">
              <h4 className="font-medium text-blue-900">NHIMA</h4>
              <p className="text-sm text-blue-700">National Health Insurance</p>
            </div>
            <div className="text-center">
              <h4 className="font-medium text-blue-900">NAPSA</h4>
              <p className="text-sm text-blue-700">National Pension Scheme</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
