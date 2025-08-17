
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useLeave } from '@/hooks/useLeave';
import { useEmployees } from '@/hooks/useEmployees';
import { Calendar } from 'lucide-react';

interface LeaveBalanceProps {
  selectedEmployeeId: string;
}

export const LeaveBalance = ({ selectedEmployeeId }: LeaveBalanceProps) => {
  const { leaveTypes, leaveRequests, getLeaveBalance } = useLeave();
  const { employees } = useEmployees();

  const employeesToShow = selectedEmployeeId 
    ? employees.filter(emp => emp.id === selectedEmployeeId)
    : employees;

  const calculateUsedDays = (employeeId: string, leaveTypeId: string) => {
    return leaveRequests
      .filter(req => 
        req.employeeId === employeeId && 
        req.leaveTypeId === leaveTypeId && 
        req.status === 'approved'
      )
      .reduce((total, req) => total + req.days, 0);
  };

  return (
    <div className="space-y-6">
      {employeesToShow.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No employees found</p>
          </CardContent>
        </Card>
      ) : (
        employeesToShow.map((employee) => (
          <Card key={employee.id}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <span>{employee.firstName} {employee.lastName}</span>
                <span className="text-sm text-gray-500 ml-2">- {employee.position}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {leaveTypes.map((leaveType) => {
                  const usedDays = calculateUsedDays(employee.id, leaveType.id);
                  const remainingDays = leaveType.daysPerYear - usedDays;
                  const usagePercentage = (usedDays / leaveType.daysPerYear) * 100;

                  return (
                    <div key={leaveType.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div
                            className="w-4 h-4 rounded-full mr-2"
                            style={{ backgroundColor: leaveType.color }}
                          ></div>
                          <span className="font-medium">{leaveType.name}</span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {usedDays}/{leaveType.daysPerYear} days
                        </span>
                      </div>
                      
                      <Progress 
                        value={usagePercentage} 
                        className="h-2"
                      />
                      
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Used: {usedDays} days</span>
                        <span>Remaining: {Math.max(0, remainingDays)} days</span>
                      </div>
                      
                      {leaveType.carryOverDays > 0 && (
                        <p className="text-xs text-gray-400">
                          Carry over allowed: {leaveType.carryOverDays} days
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
};
