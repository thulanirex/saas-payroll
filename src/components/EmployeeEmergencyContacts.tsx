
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
import { EmployeeEmergencyContact } from '@/types/employeeRecords';
import { Plus, Edit, Trash2, Phone, User } from 'lucide-react';

interface EmployeeEmergencyContactsProps {
  employeeId: string;
}

export const EmployeeEmergencyContacts = ({ employeeId }: EmployeeEmergencyContactsProps) => {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<EmployeeEmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingContact, setEditingContact] = useState<EmployeeEmergencyContact | null>(null);
  const [formData, setFormData] = useState({
    contactName: '',
    relationship: '',
    primaryPhone: '',
    secondaryPhone: '',
    email: '',
    address: '',
    isPrimaryContact: false
  });

  const fetchContacts = async () => {
    try {
      const { data, error } = await supabase
        .from('employee_emergency_contacts')
        .select('*')
        .eq('employee_id', employeeId)
        .order('is_primary_contact', { ascending: false })
        .order('contact_name', { ascending: true });

      if (error) throw error;

      const transformedContacts: EmployeeEmergencyContact[] = data?.map(contact => ({
        id: contact.id,
        employeeId: contact.employee_id,
        contactName: contact.contact_name,
        relationship: contact.relationship,
        primaryPhone: contact.primary_phone,
        secondaryPhone: contact.secondary_phone,
        email: contact.email,
        address: contact.address,
        isPrimaryContact: contact.is_primary_contact,
        createdAt: contact.created_at,
        updatedAt: contact.updated_at
      })) || [];

      setContacts(transformedContacts);
    } catch (error) {
      console.error('Error fetching emergency contacts:', error);
      toast({
        title: "Error",
        description: "Failed to load emergency contacts.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // If setting as primary contact, update existing primary contacts first
      if (formData.isPrimaryContact) {
        await supabase
          .from('employee_emergency_contacts')
          .update({ is_primary_contact: false })
          .eq('employee_id', employeeId)
          .eq('is_primary_contact', true);
      }

      const contactData = {
        employee_id: employeeId,
        contact_name: formData.contactName,
        relationship: formData.relationship,
        primary_phone: formData.primaryPhone,
        secondary_phone: formData.secondaryPhone || null,
        email: formData.email || null,
        address: formData.address || null,
        is_primary_contact: formData.isPrimaryContact
      };

      if (editingContact) {
        const { error } = await supabase
          .from('employee_emergency_contacts')
          .update({ ...contactData, updated_at: new Date().toISOString() })
          .eq('id', editingContact.id);

        if (error) throw error;

        toast({
          title: "Emergency contact updated",
          description: "Emergency contact has been updated successfully.",
        });
      } else {
        const { error } = await supabase
          .from('employee_emergency_contacts')
          .insert(contactData);

        if (error) throw error;

        toast({
          title: "Emergency contact added",
          description: "Emergency contact has been added successfully.",
        });
      }

      setShowDialog(false);
      setEditingContact(null);
      resetForm();
      fetchContacts();
    } catch (error) {
      console.error('Error saving emergency contact:', error);
      toast({
        title: "Error",
        description: "Failed to save emergency contact.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (contact: EmployeeEmergencyContact) => {
    setEditingContact(contact);
    setFormData({
      contactName: contact.contactName,
      relationship: contact.relationship,
      primaryPhone: contact.primaryPhone,
      secondaryPhone: contact.secondaryPhone || '',
      email: contact.email || '',
      address: contact.address || '',
      isPrimaryContact: contact.isPrimaryContact
    });
    setShowDialog(true);
  };

  const handleDelete = async (contactId: string) => {
    if (!confirm('Are you sure you want to delete this emergency contact?')) return;

    try {
      const { error } = await supabase
        .from('employee_emergency_contacts')
        .delete()
        .eq('id', contactId);

      if (error) throw error;

      toast({
        title: "Emergency contact deleted",
        description: "Emergency contact has been deleted successfully.",
      });

      fetchContacts();
    } catch (error) {
      console.error('Error deleting emergency contact:', error);
      toast({
        title: "Error",
        description: "Failed to delete emergency contact.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      contactName: '',
      relationship: '',
      primaryPhone: '',
      secondaryPhone: '',
      email: '',
      address: '',
      isPrimaryContact: false
    });
  };

  useEffect(() => {
    fetchContacts();
  }, [employeeId]);

  if (loading) {
    return <div>Loading emergency contacts...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Emergency Contacts</CardTitle>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingContact(null);
                resetForm();
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Emergency Contact
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingContact ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contactName">Contact Name</Label>
                    <Input
                      id="contactName"
                      value={formData.contactName}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactName: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="relationship">Relationship</Label>
                    <Input
                      id="relationship"
                      value={formData.relationship}
                      onChange={(e) => setFormData(prev => ({ ...prev, relationship: e.target.value }))}
                      placeholder="e.g., Spouse, Parent, Sibling"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="primaryPhone">Primary Phone</Label>
                    <Input
                      id="primaryPhone"
                      value={formData.primaryPhone}
                      onChange={(e) => setFormData(prev => ({ ...prev, primaryPhone: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="secondaryPhone">Secondary Phone</Label>
                    <Input
                      id="secondaryPhone"
                      value={formData.secondaryPhone}
                      onChange={(e) => setFormData(prev => ({ ...prev, secondaryPhone: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Full address"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isPrimaryContact"
                    checked={formData.isPrimaryContact}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPrimaryContact: !!checked }))}
                  />
                  <Label htmlFor="isPrimaryContact">Primary Emergency Contact</Label>
                </div>
                <div className="flex space-x-2">
                  <Button type="submit">
                    {editingContact ? 'Update Contact' : 'Add Contact'}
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
        {contacts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No emergency contacts added yet</p>
        ) : (
          <div className="space-y-4">
            {contacts.map((contact) => (
              <div key={contact.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-start space-x-4">
                    <User className="h-8 w-8 text-blue-500 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold">{contact.contactName}</h4>
                        {contact.isPrimaryContact && (
                          <Badge variant="default" className="bg-red-100 text-red-800">
                            Primary Contact
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-600 mb-2">Relationship: {contact.relationship}</p>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                          <Phone className="h-4 w-4" />
                          <span>{contact.primaryPhone}</span>
                          {contact.secondaryPhone && (
                            <span className="text-gray-500">• {contact.secondaryPhone}</span>
                          )}
                        </div>
                        {contact.email && (
                          <p>Email: {contact.email}</p>
                        )}
                        {contact.address && (
                          <p>Address: {contact.address}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(contact)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(contact.id)}>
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
