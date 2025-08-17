
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Employee } from '@/types/employee';
import { Edit, Trash2, Eye, User } from 'lucide-react';

interface EmployeeListProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (id: string) => void;
  onViewPayslip: (employee: Employee) => void;
  onViewProfile: (employee: Employee) => void;
}

export const EmployeeList = ({ employees, onEdit, onDelete, onViewPayslip, onViewProfile }: EmployeeListProps) => {
  if (employees.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-gray-500">No employees found. Add your first employee to get started.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {employees.map((employee) => (
        <Card key={employee.id}>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-4">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {employee.firstName} {employee.lastName}
                    </h3>
                    <p className="text-gray-600">{employee.position}</p>
                    <p className="text-sm text-gray-500">ID: {employee.employeeNumber}</p>
                  </div>
                  <Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
                    {employee.status}
                  </Badge>
                </div>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Department:</span> {employee.department}
                  </div>
                  <div>
                    <span className="font-medium">Salary:</span> ZMW {employee.salary.toLocaleString()}
                  </div>
                  <div>
                    <span className="font-medium">Email:</span> {employee.email}
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onViewProfile(employee)}
                >
                  <User className="h-4 w-4 mr-1" />
                  Profile
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onViewPayslip(employee)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  Payslip
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(employee)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDelete(employee.id)}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
