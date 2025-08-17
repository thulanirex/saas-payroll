
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import LeaveRequestForm from './LeaveRequestForm';
import { LeaveRequestsList } from './LeaveRequestsList';
import { LeaveBalance } from './LeaveBalance';
import { AbsenceManager } from './AbsenceManager';
import { useEmployees } from '@/hooks/useEmployees';
import { useLeave } from '@/hooks/useLeave';

export const LeaveManager = () => {
  const { employees } = useEmployees();
  const { leaveTypes, leaveRequests, absenceRecords } = useLeave();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [activeTab, setActiveTab] = useState("requests");

  const pendingRequests = leaveRequests.filter(req => req.status === 'pending').length;
  const approvedToday = leaveRequests.filter(req => 
    req.status === 'approved' && 
    new Date(req.approvedDate || '').toDateString() === new Date().toDateString()
  ).length;
  const onLeaveNow = leaveRequests.filter(req => {
    const today = new Date();
    const startDate = new Date(req.startDate);
    const endDate = new Date(req.endDate);
    return req.status === 'approved' && today >= startDate && today <= endDate;
  }).length;

  const tabs = [
    { value: "requests", label: "Leave Requests" },
    { value: "apply", label: "Apply for Leave" },
    { value: "balances", label: "Leave Balances" },
    { value: "absences", label: "Absence Management" }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Pending Requests</span>
                <span className="font-medium">{pendingRequests}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Approved Today</span>
                <span className="font-medium">{approvedToday}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">On Leave Now</span>
                <span className="font-medium">{onLeaveNow}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Employee Selection</CardTitle>
          </CardHeader>
          <CardContent>
            <select
              className="w-full p-2 border border-gray-300 rounded-md"
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
            >
              <option value="">Select Employee</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.firstName} {employee.lastName}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Leave Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {leaveTypes.map((leaveType) => (
                <div key={leaveType.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className="w-3 h-3 rounded-full mr-2" 
                      style={{ backgroundColor: leaveType.color }}
                    ></div>
                    <span className="text-sm">{leaveType.name}</span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {leaveType.isPaid ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile dropdown selector for tabs */}
      <div className="block md:hidden mb-6">
        <Label htmlFor="leave-tab-select" className="block text-sm font-medium text-gray-700 mb-2">
          Select Section
        </Label>
        <Select value={activeTab} onValueChange={setActiveTab}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a section" />
          </SelectTrigger>
          <SelectContent>
            {tabs.map((tab) => (
              <SelectItem key={tab.value} value={tab.value}>
                {tab.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        {/* Desktop tabs - hidden on mobile */}
        <TabsList className="hidden md:grid w-full grid-cols-4">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="requests">
          <LeaveRequestsList selectedEmployeeId={selectedEmployeeId} />
        </TabsContent>

        <TabsContent value="apply">
          <LeaveRequestForm selectedEmployeeId={selectedEmployeeId} />
        </TabsContent>

        <TabsContent value="balances">
          <LeaveBalance selectedEmployeeId={selectedEmployeeId} />
        </TabsContent>

        <TabsContent value="absences">
          <AbsenceManager selectedEmployeeId={selectedEmployeeId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
