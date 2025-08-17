
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Employee } from '@/types/employee';
import { EmployeeDocuments } from './EmployeeDocuments';
import { EmployeeQualifications } from './EmployeeQualifications';
import { EmployeeWorkHistory } from './EmployeeWorkHistory';
import { EmployeeEmergencyContacts } from './EmployeeEmergencyContacts';
import { EmployeeNotes } from './EmployeeNotes';
import { EmployeePayrollHistory } from './EmployeePayrollHistory';
import { ArrowLeft, Edit, Mail, Phone, Calendar, Building, DollarSign } from 'lucide-react';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { ContractsList } from './ContractsList';

interface EmployeeProfileProps {
  employee: Employee;
  onEdit: () => void;
  onBack: () => void;
}

export const EmployeeProfile = ({ employee, onEdit, onBack }: EmployeeProfileProps) => {
  const { enabled: contractsEnabled } = useFeatureGate('contracts');
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Employees
          </Button>
          <div>
            <h1 className="text-3xl font-bold">
              {employee.firstName} {employee.lastName}
            </h1>
            <p className="text-gray-600">{employee.position}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
            {employee.status}
          </Badge>
          <Button onClick={onEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Employee
          </Button>
        </div>
      </div>

      {/* Basic Information Card */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{employee.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium">{employee.phone || 'Not provided'}</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Building className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Department</p>
                  <p className="font-medium">{employee.department}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Start Date</p>
                  <p className="font-medium">{new Date(employee.startDate).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <DollarSign className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Monthly Salary</p>
                  <p className="font-medium">ZMW {employee.salary.toLocaleString()}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Employee Number</p>
                <p className="font-medium">{employee.employeeNumber}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Information Tabs */}
      <Tabs defaultValue="payroll" className="w-full">
        <TabsList className={`grid w-full ${contractsEnabled ? 'grid-cols-7' : 'grid-cols-6'}`}>
          <TabsTrigger value="payroll">Payroll History</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="qualifications">Qualifications</TabsTrigger>
          <TabsTrigger value="workHistory">Work History</TabsTrigger>
          <TabsTrigger value="contacts">Emergency Contacts</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          {contractsEnabled && (
            <TabsTrigger value="contracts">Contracts</TabsTrigger>
          )}
        </TabsList>
        
        <TabsContent value="payroll">
          <EmployeePayrollHistory employee={employee} />
        </TabsContent>
        
        <TabsContent value="documents">
          <EmployeeDocuments employeeId={employee.id} />
        </TabsContent>
        
        <TabsContent value="qualifications">
          <EmployeeQualifications employeeId={employee.id} />
        </TabsContent>
        
        <TabsContent value="workHistory">
          <EmployeeWorkHistory employeeId={employee.id} />
        </TabsContent>
        
        <TabsContent value="contacts">
          <EmployeeEmergencyContacts employeeId={employee.id} />
        </TabsContent>
        
        <TabsContent value="notes">
          <EmployeeNotes employeeId={employee.id} />
        </TabsContent>
        {contractsEnabled && (
          <TabsContent value="contracts">
            <ContractsList employeeId={employee.id} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};
