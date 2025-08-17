
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useLeave } from '@/hooks/useLeave';
import { useEmployees } from '@/hooks/useEmployees';
import { useToast } from '@/hooks/use-toast';
import { Check, X, Calendar } from 'lucide-react';

interface LeaveRequestsListProps {
  selectedEmployeeId: string;
}

export const LeaveRequestsList = ({ selectedEmployeeId }: LeaveRequestsListProps) => {
  const { leaveRequests, leaveTypes, updateLeaveRequest } = useLeave();
  const { employees } = useEmployees();
  const { toast } = useToast();

  const filteredRequests = selectedEmployeeId 
    ? leaveRequests.filter(req => req.employeeId === selectedEmployeeId)
    : leaveRequests;

  const getEmployee = (id: string) => employees.find(emp => emp.id === id);
  const getLeaveType = (id: string) => leaveTypes.find(type => type.id === id);

  const handleApprove = (requestId: string) => {
    updateLeaveRequest(requestId, {
      status: 'approved',
      approvedBy: 'Current User',
      approvedDate: new Date().toISOString()
    });
    toast({
      title: "Leave approved",
      description: "The leave request has been approved.",
    });
  };

  const handleReject = (requestId: string) => {
    updateLeaveRequest(requestId, {
      status: 'rejected',
      approvedBy: 'Current User',
      approvedDate: new Date().toISOString()
    });
    toast({
      title: "Leave rejected",
      description: "The leave request has been rejected.",
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return variants[status as keyof typeof variants] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-4">
      {filteredRequests.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No leave requests found</p>
            {selectedEmployeeId && (
              <p className="text-sm text-gray-400 mt-2">
                Selected employee has no leave requests
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        filteredRequests.map((request) => {
          const employee = getEmployee(request.employeeId);
          const leaveType = getLeaveType(request.leaveTypeId);
          
          return (
            <Card key={request.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      {employee?.firstName} {employee?.lastName}
                    </CardTitle>
                    <p className="text-sm text-gray-600">{employee?.position}</p>
                  </div>
                  <Badge className={getStatusBadge(request.status)}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Leave Type</p>
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: leaveType?.color }}
                      ></div>
                      <p className="font-medium">{leaveType?.name}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="font-medium">{request.days} days</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Start Date</p>
                    <p className="font-medium">{new Date(request.startDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">End Date</p>
                    <p className="font-medium">{new Date(request.endDate).toLocaleDateString()}</p>
                  </div>
                </div>

                {request.reason && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">Reason</p>
                    <p className="text-sm">{request.reason}</p>
                  </div>
                )}

                <div className="text-xs text-gray-500 mb-4">
                  Applied on: {new Date(request.appliedDate).toLocaleDateString()}
                  {request.approvedBy && (
                    <span className="ml-4">
                      {request.status === 'approved' ? 'Approved' : 'Rejected'} by: {request.approvedBy}
                    </span>
                  )}
                </div>

                {request.status === 'pending' && (
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => handleApprove(request.id)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReject(request.id)}
                      className="border-red-300 text-red-600 hover:bg-red-50"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
};
