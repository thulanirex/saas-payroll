
export interface LeaveType {
  id: string;
  name: string;
  daysPerYear: number;
  carryOverDays: number;
  color: string;
  isPaid: boolean; // New field to track if leave is paid or unpaid
  requiresApproval: boolean; // Some leave types might not require approval
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  approvedBy?: string;
  approvedDate?: string;
  isPaid?: boolean; // Override for specific requests
}

export interface LeaveBalance {
  employeeId: string;
  leaveTypeId: string;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  year: number;
}

export interface AbsenceRecord {
  id: string;
  employeeId: string;
  date: string;
  reason: string;
  isApproved: boolean;
  isPaid: boolean;
  createdBy: string;
  createdDate: string;
}
