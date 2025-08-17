import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { EmployeeQualification } from '@/types/employeeRecords';
import { Plus, Edit, Trash2, Award, CheckCircle } from 'lucide-react';

interface EmployeeQualificationsProps {
  employeeId: string;
}

export const EmployeeQualifications = ({ employeeId }: EmployeeQualificationsProps) => {
  const { toast } = useToast();
  const [qualifications, setQualifications] = useState<EmployeeQualification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingQualification, setEditingQualification] = useState<EmployeeQualification | null>(null);
  const [formData, setFormData] = useState<{
    qualificationType: EmployeeQualification['qualificationType'];
    institution: string;
    qualificationName: string;
    fieldOfStudy: string;
    gradeOrScore: string;
    startDate: string;
    completionDate: string;
    expiryDate: string;
    isVerified: boolean;
    verificationNotes: string;
  }>({
    qualificationType: 'certificate',
    institution: '',
    qualificationName: '',
    fieldOfStudy: '',
    gradeOrScore: '',
    startDate: '',
    completionDate: '',
    expiryDate: '',
    isVerified: false,
    verificationNotes: ''
  });

  const qualificationTypes = [
    { value: 'degree', label: 'Degree' },
    { value: 'diploma', label: 'Diploma' },
    { value: 'certificate', label: 'Certificate' },
    { value: 'license', label: 'License' },
    { value: 'training', label: 'Training' }
  ] as const;

  const fetchQualifications = async () => {
    try {
      const { data, error } = await supabase
        .from('employee_qualifications')
        .select('*')
        .eq('employee_id', employeeId)
        .order('completion_date', { ascending: false });

      if (error) throw error;

      const transformedQualifications: EmployeeQualification[] = data?.map(qual => ({
        id: qual.id,
        employeeId: qual.employee_id,
        qualificationType: qual.qualification_type as EmployeeQualification['qualificationType'],
        institution: qual.institution,
        qualificationName: qual.qualification_name,
        fieldOfStudy: qual.field_of_study,
        gradeOrScore: qual.grade_or_score,
        startDate: qual.start_date,
        completionDate: qual.completion_date,
        expiryDate: qual.expiry_date,
        isVerified: qual.is_verified,
        verificationDate: qual.verification_date,
        verificationNotes: qual.verification_notes,
        createdAt: qual.created_at,
        updatedAt: qual.updated_at
      })) || [];

      setQualifications(transformedQualifications);
    } catch (error) {
      console.error('Error fetching qualifications:', error);
      toast({
        title: "Error",
        description: "Failed to load qualifications.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const qualificationData = {
        employee_id: employeeId,
        qualification_type: formData.qualificationType,
        institution: formData.institution,
        qualification_name: formData.qualificationName,
        field_of_study: formData.fieldOfStudy || null,
        grade_or_score: formData.gradeOrScore || null,
        start_date: formData.startDate || null,
        completion_date: formData.completionDate || null,
        expiry_date: formData.expiryDate || null,
        is_verified: formData.isVerified,
        verification_notes: formData.verificationNotes || null
      };

      if (editingQualification) {
        const { error } = await supabase
          .from('employee_qualifications')
          .update({ ...qualificationData, updated_at: new Date().toISOString() })
          .eq('id', editingQualification.id);

        if (error) throw error;

        toast({
          title: "Qualification updated",
          description: "Qualification has been updated successfully.",
        });
      } else {
        const { error } = await supabase
          .from('employee_qualifications')
          .insert(qualificationData);

        if (error) throw error;

        toast({
          title: "Qualification added",
          description: "Qualification has been added successfully.",
        });
      }

      setShowDialog(false);
      setEditingQualification(null);
      resetForm();
      fetchQualifications();
    } catch (error) {
      console.error('Error saving qualification:', error);
      toast({
        title: "Error",
        description: "Failed to save qualification.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (qualification: EmployeeQualification) => {
    setEditingQualification(qualification);
    setFormData({
      qualificationType: qualification.qualificationType,
      institution: qualification.institution,
      qualificationName: qualification.qualificationName,
      fieldOfStudy: qualification.fieldOfStudy || '',
      gradeOrScore: qualification.gradeOrScore || '',
      startDate: qualification.startDate || '',
      completionDate: qualification.completionDate || '',
      expiryDate: qualification.expiryDate || '',
      isVerified: qualification.isVerified,
      verificationNotes: qualification.verificationNotes || ''
    });
    setShowDialog(true);
  };

  const handleDelete = async (qualificationId: string) => {
    if (!confirm('Are you sure you want to delete this qualification?')) return;

    try {
      const { error } = await supabase
        .from('employee_qualifications')
        .delete()
        .eq('id', qualificationId);

      if (error) throw error;

      toast({
        title: "Qualification deleted",
        description: "Qualification has been deleted successfully.",
      });

      fetchQualifications();
    } catch (error) {
      console.error('Error deleting qualification:', error);
      toast({
        title: "Error",
        description: "Failed to delete qualification.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      qualificationType: 'certificate',
      institution: '',
      qualificationName: '',
      fieldOfStudy: '',
      gradeOrScore: '',
      startDate: '',
      completionDate: '',
      expiryDate: '',
      isVerified: false,
      verificationNotes: ''
    });
  };

  useEffect(() => {
    fetchQualifications();
  }, [employeeId]);

  if (loading) {
    return <div>Loading qualifications...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Qualifications & Certifications</CardTitle>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingQualification(null);
                resetForm();
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Qualification
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingQualification ? 'Edit Qualification' : 'Add New Qualification'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="qualificationType">Type</Label>
                    <Select
                      value={formData.qualificationType}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, qualificationType: value as EmployeeQualification['qualificationType'] }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {qualificationTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="institution">Institution</Label>
                    <Input
                      id="institution"
                      value={formData.institution}
                      onChange={(e) => setFormData(prev => ({ ...prev, institution: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="qualificationName">Qualification Name</Label>
                  <Input
                    id="qualificationName"
                    value={formData.qualificationName}
                    onChange={(e) => setFormData(prev => ({ ...prev, qualificationName: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fieldOfStudy">Field of Study</Label>
                    <Input
                      id="fieldOfStudy"
                      value={formData.fieldOfStudy}
                      onChange={(e) => setFormData(prev => ({ ...prev, fieldOfStudy: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="gradeOrScore">Grade/Score</Label>
                    <Input
                      id="gradeOrScore"
                      value={formData.gradeOrScore}
                      onChange={(e) => setFormData(prev => ({ ...prev, gradeOrScore: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="completionDate">Completion Date</Label>
                    <Input
                      id="completionDate"
                      type="date"
                      value={formData.completionDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, completionDate: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="expiryDate">Expiry Date</Label>
                    <Input
                      id="expiryDate"
                      type="date"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isVerified"
                    checked={formData.isVerified}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isVerified: !!checked }))}
                  />
                  <Label htmlFor="isVerified">Verified</Label>
                </div>
                <div>
                  <Label htmlFor="verificationNotes">Verification Notes</Label>
                  <Textarea
                    id="verificationNotes"
                    value={formData.verificationNotes}
                    onChange={(e) => setFormData(prev => ({ ...prev, verificationNotes: e.target.value }))}
                    placeholder="Notes about verification status"
                  />
                </div>
                <div className="flex space-x-2">
                  <Button type="submit">
                    {editingQualification ? 'Update Qualification' : 'Add Qualification'}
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
        {qualifications.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No qualifications added yet</p>
        ) : (
          <div className="space-y-4">
            {qualifications.map((qualification) => (
              <div key={qualification.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-start space-x-4">
                    <Award className="h-8 w-8 text-blue-500 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold">{qualification.qualificationName}</h4>
                        <Badge variant="outline">
                          {qualificationTypes.find(t => t.value === qualification.qualificationType)?.label}
                        </Badge>
                        {qualification.isVerified && (
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-600 mb-1">{qualification.institution}</p>
                      {qualification.fieldOfStudy && (
                        <p className="text-sm text-gray-500 mb-1">Field: {qualification.fieldOfStudy}</p>
                      )}
                      {qualification.gradeOrScore && (
                        <p className="text-sm text-gray-500 mb-1">Grade: {qualification.gradeOrScore}</p>
                      )}
                      <div className="text-sm text-gray-500">
                        {qualification.startDate && qualification.completionDate ? (
                          <span>{new Date(qualification.startDate).getFullYear()} - {new Date(qualification.completionDate).getFullYear()}</span>
                        ) : qualification.completionDate && (
                          <span>Completed: {new Date(qualification.completionDate).toLocaleDateString()}</span>
                        )}
                        {qualification.expiryDate && (
                          <span className="ml-2">Expires: {new Date(qualification.expiryDate).toLocaleDateString()}</span>
                        )}
                      </div>
                      {qualification.verificationNotes && (
                        <p className="text-sm text-gray-600 mt-2">{qualification.verificationNotes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(qualification)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(qualification.id)}>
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
