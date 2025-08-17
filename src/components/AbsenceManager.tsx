
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useLeave } from '@/hooks/useLeave';
import { useEmployees } from '@/hooks/useEmployees';
import { useToast } from '@/hooks/use-toast';
import { UserX, Plus, Check, X } from 'lucide-react';

interface AbsenceManagerProps {
  selectedEmployeeId: string;
}

export const AbsenceManager = ({ selectedEmployeeId }: AbsenceManagerProps) => {
  const { absenceRecords, addAbsenceRecord, updateAbsenceRecord } = useLeave();
  const { employees } = useEmployees();
  const { toast } = useToast();

  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: selectedEmployeeId || '',
    date: '',
    reason: '',
    isPaid: false
  });

  const filteredAbsences = selectedEmployeeId 
    ? absenceRecords.filter(record => record.employeeId === selectedEmployeeId)
    : absenceRecords;

  const getEmployee = (id: string) => employees.find(emp => emp.id === id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.employeeId || !formData.date || !formData.reason) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    addAbsenceRecord({
      ...formData,
      isApproved: false,
      createdBy: 'Current User'
    });

    toast({
      title: "Absence recorded",
      description: `Absence has been recorded for ${formData.date}.`,
    });

    setFormData({
      employeeId: selectedEmployeeId || '',
      date: '',
      reason: '',
      isPaid: false
    });
    setShowAddForm(false);
  };

  const handleApprove = (recordId: string, isPaid: boolean) => {
    updateAbsenceRecord(recordId, { isApproved: true, isPaid });
    toast({
      title: "Absence approved",
      description: `Absence has been marked as ${isPaid ? 'paid' : 'unpaid'}.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Absence Management</h2>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Record Absence
        </Button>
      </div>

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Record Employee Absence</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="employee">Employee</Label>
                  <select
                    id="employee"
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    required
                  >
                    <option value="">Select Employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.firstName} {employee.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="date">Absence Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="reason">Reason for Absence</Label>
                <textarea
                  id="reason"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Reason for absence..."
                  required
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPaid"
                  checked={formData.isPaid}
                  onChange={(e) => setFormData({ ...formData, isPaid: e.target.checked })}
                />
                <Label htmlFor="isPaid">Mark as paid absence</Label>
              </div>

              <div className="flex space-x-2">
                <Button type="submit">Record Absence</Button>
                <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {filteredAbsences.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <UserX className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No absence records found</p>
            </CardContent>
          </Card>
        ) : (
          filteredAbsences.map((record) => {
            const employee = getEmployee(record.employeeId);
            
            return (
              <Card key={record.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        {employee?.firstName} {employee?.lastName}
                      </CardTitle>
                      <p className="text-sm text-gray-600">{employee?.position}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Badge variant={record.isPaid ? "default" : "destructive"}>
                        {record.isPaid ? 'Paid' : 'Unpaid'}
                      </Badge>
                      <Badge variant={record.isApproved ? "default" : "secondary"}>
                        {record.isApproved ? 'Approved' : 'Pending'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Date:</span>
                      <span className="font-medium">{new Date(record.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Reason:</span>
                      <span className="font-medium">{record.reason}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Recorded by:</span>
                      <span className="font-medium">{record.createdBy}</span>
                    </div>
                  </div>

                  {!record.isApproved && (
                    <div className="flex space-x-2 mt-4">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(record.id, true)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve as Paid
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApprove(record.id, false)}
                        className="border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Approve as Unpaid
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};
