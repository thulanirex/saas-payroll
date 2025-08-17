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
import { useAuth } from '@/contexts/AuthContext';
import { EmployeeNote } from '@/types/employeeRecords';
import { Plus, Edit, Trash2, FileText, Lock } from 'lucide-react';

interface EmployeeNotesProps {
  employeeId: string;
}

export const EmployeeNotes = ({ employeeId }: EmployeeNotesProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [notes, setNotes] = useState<EmployeeNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingNote, setEditingNote] = useState<EmployeeNote | null>(null);
  const [formData, setFormData] = useState<{
    noteType: EmployeeNote['noteType'];
    subject: string;
    content: string;
    isConfidential: boolean;
  }>({
    noteType: 'general',
    subject: '',
    content: '',
    isConfidential: false
  });

  const noteTypes = [
    { value: 'general', label: 'General', color: 'bg-gray-100 text-gray-800' },
    { value: 'performance', label: 'Performance', color: 'bg-blue-100 text-blue-800' },
    { value: 'disciplinary', label: 'Disciplinary', color: 'bg-red-100 text-red-800' },
    { value: 'achievement', label: 'Achievement', color: 'bg-green-100 text-green-800' },
    { value: 'training', label: 'Training', color: 'bg-purple-100 text-purple-800' }
  ] as const;

  const fetchNotes = async () => {
    try {
      const { data, error } = await supabase
        .from('employee_notes')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedNotes: EmployeeNote[] = data?.map(note => ({
        id: note.id,
        employeeId: note.employee_id,
        noteType: note.note_type as EmployeeNote['noteType'],
        subject: note.subject,
        content: note.content,
        isConfidential: note.is_confidential,
        createdBy: note.created_by,
        createdAt: note.created_at,
        updatedAt: note.updated_at
      })) || [];

      setNotes(transformedNotes);
    } catch (error) {
      console.error('Error fetching notes:', error);
      toast({
        title: "Error",
        description: "Failed to load notes.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const noteData = {
        employee_id: employeeId,
        note_type: formData.noteType,
        subject: formData.subject,
        content: formData.content,
        is_confidential: formData.isConfidential,
        created_by: user.id
      };

      if (editingNote) {
        const { error } = await supabase
          .from('employee_notes')
          .update({ ...noteData, updated_at: new Date().toISOString() })
          .eq('id', editingNote.id);

        if (error) throw error;

        toast({
          title: "Note updated",
          description: "Note has been updated successfully.",
        });
      } else {
        const { error } = await supabase
          .from('employee_notes')
          .insert(noteData);

        if (error) throw error;

        toast({
          title: "Note added",
          description: "Note has been added successfully.",
        });
      }

      setShowDialog(false);
      setEditingNote(null);
      resetForm();
      fetchNotes();
    } catch (error) {
      console.error('Error saving note:', error);
      toast({
        title: "Error",
        description: "Failed to save note.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (note: EmployeeNote) => {
    setEditingNote(note);
    setFormData({
      noteType: note.noteType,
      subject: note.subject,
      content: note.content,
      isConfidential: note.isConfidential
    });
    setShowDialog(true);
  };

  const handleDelete = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      const { error } = await supabase
        .from('employee_notes')
        .delete()
        .eq('id', noteId);

      if (error) throw error;

      toast({
        title: "Note deleted",
        description: "Note has been deleted successfully.",
      });

      fetchNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
      toast({
        title: "Error",
        description: "Failed to delete note.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      noteType: 'general',
      subject: '',
      content: '',
      isConfidential: false
    });
  };

  useEffect(() => {
    fetchNotes();
  }, [employeeId]);

  if (loading) {
    return <div>Loading notes...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Employee Notes</CardTitle>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingNote(null);
                resetForm();
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Note
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingNote ? 'Edit Note' : 'Add New Note'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="noteType">Note Type</Label>
                    <Select
                      value={formData.noteType}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, noteType: value as EmployeeNote['noteType'] }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {noteTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2 mt-6">
                    <Checkbox
                      id="isConfidential"
                      checked={formData.isConfidential}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isConfidential: !!checked }))}
                    />
                    <Label htmlFor="isConfidential">Confidential</Label>
                  </div>
                </div>
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                    rows={6}
                    required
                  />
                </div>
                <div className="flex space-x-2">
                  <Button type="submit">
                    {editingNote ? 'Update Note' : 'Add Note'}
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
        {notes.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No notes added yet</p>
        ) : (
          <div className="space-y-4">
            {notes.map((note) => {
              const noteTypeConfig = noteTypes.find(t => t.value === note.noteType);
              return (
                <div key={note.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-4 flex-1">
                      <FileText className="h-8 w-8 text-blue-500 mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold">{note.subject}</h4>
                          <Badge variant="outline" className={noteTypeConfig?.color}>
                            {noteTypeConfig?.label}
                          </Badge>
                          {note.isConfidential && (
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                              <Lock className="h-3 w-3 mr-1" />
                              Confidential
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-600 mb-2 whitespace-pre-wrap">{note.content}</p>
                        <div className="text-sm text-gray-500">
                          Added on {new Date(note.createdAt).toLocaleDateString()} at {new Date(note.createdAt).toLocaleTimeString()}
                          {note.updatedAt !== note.createdAt && (
                            <span className="ml-2">• Updated {new Date(note.updatedAt).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(note)}>
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(note.id)}>
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
