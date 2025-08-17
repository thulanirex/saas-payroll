
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { useEmployees } from '@/hooks/useEmployees';
import { EmployeeForm } from '@/components/EmployeeForm';
import { EmployeeList } from '@/components/EmployeeList';
import { EmployeeProfile } from '@/components/EmployeeProfile';
import { PayslipView } from '@/components/PayslipView';
import { Employee } from '@/types/employee';

const Employees = () => {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useEmployees();
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [viewingProfile, setViewingProfile] = useState<Employee | null>(null);
  const [viewingPayslip, setViewingPayslip] = useState<Employee | null>(null);

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setShowForm(true);
    setViewingProfile(null);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setShowForm(true);
    setViewingProfile(null);
  };

  const handleViewProfile = (employee: Employee) => {
    setViewingProfile(employee);
    setShowForm(false);
  };

  const handleSubmit = (employeeData: Omit<Employee, 'id'>) => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, employeeData);
    } else {
      addEmployee(employeeData);
    }
    setShowForm(false);
    setEditingEmployee(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEmployee(null);
  };

  const handleBackToList = () => {
    setViewingProfile(null);
    setShowForm(false);
  };

  const handleDeleteEmployee = (id: string) => {
    if (confirm('Are you sure you want to delete this employee?')) {
      deleteEmployee(id);
    }
  };

  const handleViewPayslip = (employee: Employee) => {
    setViewingPayslip(employee);
  };

  const getCurrentPeriod = () => {
    const now = new Date();
    return `${now.toLocaleString('default', { month: 'long' })} ${now.getFullYear()}`;
  };

  if (viewingProfile) {
    return (
      <EmployeeProfile
        employee={viewingProfile}
        onEdit={() => handleEditEmployee(viewingProfile)}
        onBack={handleBackToList}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Employee Management</h2>
        <p className="text-gray-600 mt-2">Manage your workforce and employee information</p>
      </div>

      {showForm ? (
        <EmployeeForm
          employee={editingEmployee || undefined}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-bold text-gray-900">
              Employees ({employees.length})
            </h3>
            <Button 
              className="bg-blue-600 hover:bg-blue-700"
              onClick={handleAddEmployee}
            >
              Add New Employee
            </Button>
          </div>
          
          <EmployeeList
            employees={employees}
            onEdit={handleEditEmployee}
            onDelete={handleDeleteEmployee}
            onViewPayslip={handleViewPayslip}
            onViewProfile={handleViewProfile}
          />
        </div>
      )}

      {viewingPayslip && (
        <PayslipView
          employee={viewingPayslip}
          period={getCurrentPeriod()}
          onClose={() => setViewingPayslip(null)}
        />
      )}
    </div>
  );
};

export default Employees;
