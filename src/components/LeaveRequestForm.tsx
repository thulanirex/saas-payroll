
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLeave } from '@/hooks/useLeave';
import { useEmployees } from '@/hooks/useEmployees';
import { useToast } from '@/hooks/use-toast';

interface LeaveRequestFormProps {
  selectedEmployeeId?: string;
}

const LeaveRequestForm = ({ selectedEmployeeId }: LeaveRequestFormProps) => {
  const { leaveTypes, addLeaveRequest, calculateDaysBetween } = useLeave();
  const { employees } = useEmployees();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    employeeId: '',
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: ''
  });

  // Update form when selectedEmployeeId changes
  useEffect(() => {
    if (selectedEmployeeId) {
      setFormData(prev => ({ ...prev, employeeId: selectedEmployeeId }));
    }
  }, [selectedEmployeeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.employeeId || !formData.leaveTypeId || !formData.startDate || !formData.endDate) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const days = calculateDaysBetween(formData.startDate, formData.endDate);
    const leaveType = leaveTypes.find(lt => lt.id === formData.leaveTypeId);
    
    await addLeaveRequest({
      employeeId: formData.employeeId,
      leaveTypeId: formData.leaveTypeId,
      startDate: formData.startDate,
      endDate: formData.endDate,
      days,
      reason: formData.reason,
      isPaid: leaveType?.isPaid || false
    });

    // Reset form
    setFormData({
      employeeId: selectedEmployeeId || '',
      leaveTypeId: '',
      startDate: '',
      endDate: '',
      reason: ''
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit Leave Request</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="employee">Employee</Label>
            <Select value={formData.employeeId} onValueChange={(value) => setFormData({...formData, employeeId: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((employee) => (
                  <SelectItem key={employee.id} value={employee.id}>
                    {employee.firstName} {employee.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="leaveType">Leave Type</Label>
            <Select value={formData.leaveTypeId} onValueChange={(value) => setFormData({...formData, leaveTypeId: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Select leave type" />
              </SelectTrigger>
              <SelectContent>
                {leaveTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              />
            </div>
          </div>

          {formData.startDate && formData.endDate && (
            <div className="text-sm text-gray-600">
              Days requested: {calculateDaysBetween(formData.startDate, formData.endDate)}
            </div>
          )}

          <div>
            <Label htmlFor="reason">Reason (Optional)</Label>
            <Textarea
              id="reason"
              placeholder="Enter reason for leave..."
              value={formData.reason}
              onChange={(e) => setFormData({...formData, reason: e.target.value})}
            />
          </div>

          <Button type="submit" className="w-full">
            Submit Leave Request
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default LeaveRequestForm;
