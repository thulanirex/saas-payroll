
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { EmployeeWorkHistory as WorkHistory } from '@/types/employeeRecords';
import { Plus, Edit, Trash2, Briefcase } from 'lucide-react';

interface EmployeeWorkHistoryProps {
  employeeId: string;
}

export const EmployeeWorkHistory = ({ employeeId }: EmployeeWorkHistoryProps) => {
  const { toast } = useToast();
  const [workHistory, setWorkHistory] = useState<WorkHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingWork, setEditingWork] = useState<WorkHistory | null>(null);
  const [formData, setFormData] = useState({
    companyName: '',
    positionTitle: '',
    department: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    jobDescription: '',
    reasonForLeaving: '',
    supervisorName: '',
    supervisorContact: '',
    salaryRange: ''
  });

  const fetchWorkHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('employee_work_history')
        .select('*')
        .eq('employee_id', employeeId)
        .order('start_date', { ascending: false });

      if (error) throw error;

      const transformedWorkHistory: WorkHistory[] = data?.map(work => ({
        id: work.id,
        employeeId: work.employee_id,
        companyName: work.company_name,
        positionTitle: work.position_title,
        department: work.department,
        startDate: work.start_date,
        endDate: work.end_date,
        isCurrent: work.is_current,
        jobDescription: work.job_description,
        reasonForLeaving: work.reason_for_leaving,
        supervisorName: work.supervisor_name,
        supervisorContact: work.supervisor_contact,
        salaryRange: work.salary_range,
        createdAt: work.created_at,
        updatedAt: work.updated_at
      })) || [];

      setWorkHistory(transformedWorkHistory);
    } catch (error) {
      console.error('Error fetching work history:', error);
      toast({
        title: "Error",
        description: "Failed to load work history.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const workData = {
        employee_id: employeeId,
        company_name: formData.companyName,
        position_title: formData.positionTitle,
        department: formData.department || null,
        start_date: formData.startDate,
        end_date: formData.isCurrent ? null : formData.endDate || null,
        is_current: formData.isCurrent,
        job_description: formData.jobDescription || null,
        reason_for_leaving: formData.reasonForLeaving || null,
        supervisor_name: formData.supervisorName || null,
        supervisor_contact: formData.supervisorContact || null,
        salary_range: formData.salaryRange || null
      };

      if (editingWork) {
        const { error } = await supabase
          .from('employee_work_history')
          .update({ ...workData, updated_at: new Date().toISOString() })
          .eq('id', editingWork.id);

        if (error) throw error;

        toast({
          title: "Work history updated",
          description: "Work history has been updated successfully.",
        });
      } else {
        const { error } = await supabase
          .from('employee_work_history')
          .insert(workData);

        if (error) throw error;

        toast({
          title: "Work history added",
          description: "Work history has been added successfully.",
        });
      }

      setShowDialog(false);
      setEditingWork(null);
      resetForm();
      fetchWorkHistory();
    } catch (error) {
      console.error('Error saving work history:', error);
      toast({
        title: "Error",
        description: "Failed to save work history.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (work: WorkHistory) => {
    setEditingWork(work);
    setFormData({
      companyName: work.companyName,
      positionTitle: work.positionTitle,
      department: work.department || '',
      startDate: work.startDate,
      endDate: work.endDate || '',
      isCurrent: work.isCurrent,
      jobDescription: work.jobDescription || '',
      reasonForLeaving: work.reasonForLeaving || '',
      supervisorName: work.supervisorName || '',
      supervisorContact: work.supervisorContact || '',
      salaryRange: work.salaryRange || ''
    });
    setShowDialog(true);
  };

  const handleDelete = async (workId: string) => {
    if (!confirm('Are you sure you want to delete this work history?')) return;

    try {
      const { error } = await supabase
        .from('employee_work_history')
        .delete()
        .eq('id', workId);

      if (error) throw error;

      toast({
        title: "Work history deleted",
        description: "Work history has been deleted successfully.",
      });

      fetchWorkHistory();
    } catch (error) {
      console.error('Error deleting work history:', error);
      toast({
        title: "Error",
        description: "Failed to delete work history.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      companyName: '',
      positionTitle: '',
      department: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      jobDescription: '',
      reasonForLeaving: '',
      supervisorName: '',
      supervisorContact: '',
      salaryRange: ''
    });
  };

  useEffect(() => {
    fetchWorkHistory();
  }, [employeeId]);

  if (loading) {
    return <div>Loading work history...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Work History</CardTitle>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingWork(null);
                resetForm();
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Work Experience
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingWork ? 'Edit Work Experience' : 'Add Work Experience'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input
                      id="companyName"
                      value={formData.companyName}
                      onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="positionTitle">Position Title</Label>
                    <Input
                      id="positionTitle"
                      value={formData.positionTitle}
                      onChange={(e) => setFormData(prev => ({ ...prev, positionTitle: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                      disabled={formData.isCurrent}
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isCurrent"
                    checked={formData.isCurrent}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isCurrent: !!checked, endDate: checked ? '' : prev.endDate }))}
                  />
                  <Label htmlFor="isCurrent">Currently working here</Label>
                </div>
                <div>
                  <Label htmlFor="jobDescription">Job Description</Label>
                  <Textarea
                    id="jobDescription"
                    value={formData.jobDescription}
                    onChange={(e) => setFormData(prev => ({ ...prev, jobDescription: e.target.value }))}
                    placeholder="Describe the role and responsibilities"
                  />
                </div>
                {!formData.isCurrent && (
                  <div>
                    <Label htmlFor="reasonForLeaving">Reason for Leaving</Label>
                    <Input
                      id="reasonForLeaving"
                      value={formData.reasonForLeaving}
                      onChange={(e) => setFormData(prev => ({ ...prev, reasonForLeaving: e.target.value }))}
                    />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="supervisorName">Supervisor Name</Label>
                    <Input
                      id="supervisorName"
                      value={formData.supervisorName}
                      onChange={(e) => setFormData(prev => ({ ...prev, supervisorName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="supervisorContact">Supervisor Contact</Label>
                    <Input
                      id="supervisorContact"
                      value={formData.supervisorContact}
                      onChange={(e) => setFormData(prev => ({ ...prev, supervisorContact: e.target.value }))}
                      placeholder="Phone or email"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="salaryRange">Salary Range</Label>
                  <Input
                    id="salaryRange"
                    value={formData.salaryRange}
                    onChange={(e) => setFormData(prev => ({ ...prev, salaryRange: e.target.value }))}
                    placeholder="e.g., 50,000 - 60,000"
                  />
                </div>
                <div className="flex space-x-2">
                  <Button type="submit">
                    {editingWork ? 'Update Experience' : 'Add Experience'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {workHistory.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No work history added yet</p>
        ) : (
          <div className="space-y-4">
            {workHistory.map((work) => (
              <div key={work.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-start space-x-4">
                    <Briefcase className="h-8 w-8 text-blue-500 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold">{work.positionTitle}</h4>
                        {work.isCurrent && (
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            Current Position
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-600 mb-1">{work.companyName}</p>
                      {work.department && (
                        <p className="text-sm text-gray-500 mb-1">Department: {work.department}</p>
                      )}
                      <div className="text-sm text-gray-500 mb-2">
                        {new Date(work.startDate).toLocaleDateString()} - {work.isCurrent ? 'Present' : work.endDate ? new Date(work.endDate).toLocaleDateString() : 'Present'}
                      </div>
                      {work.jobDescription && (
                        <p className="text-sm text-gray-600 mb-2">{work.jobDescription}</p>
                      )}
                      {work.reasonForLeaving && (
                        <p className="text-sm text-gray-500 mb-1">Reason for leaving: {work.reasonForLeaving}</p>
                      )}
                      {work.supervisorName && (
                        <p className="text-sm text-gray-500">
                          Supervisor: {work.supervisorName}
                          {work.supervisorContact && ` (${work.supervisorContact})`}
                        </p>
                      )}
                      {work.salaryRange && (
                        <p className="text-sm text-gray-500">Salary: {work.salaryRange}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(work)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(work.id)}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
