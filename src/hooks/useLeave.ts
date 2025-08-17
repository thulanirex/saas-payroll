import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { LeaveType, LeaveRequest, AbsenceRecord } from '@/types/leave';

export const useLeave = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [absenceRecords, setAbsenceRecords] = useState<AbsenceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch leave types from database
  const fetchLeaveTypes = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('leave_types')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedLeaveTypes: LeaveType[] = data?.map(lt => ({
        id: lt.id,
        name: lt.name,
        daysPerYear: lt.days_per_year,
        carryOverDays: lt.carry_over_days,
        color: lt.color,
        isPaid: lt.is_paid,
        requiresApproval: lt.requires_approval
      })) || [];

      setLeaveTypes(transformedLeaveTypes);
    } catch (error) {
      console.error('Error fetching leave types:', error);
      toast({
        title: "Error",
        description: "Failed to load leave types.",
        variant: "destructive",
      });
    }
  };

  // Fetch leave requests from database
  const fetchLeaveRequests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('leave_requests')
        .select(`
          *,
          employee:employees(*),
          leave_type:leave_types(*)
        `)
        .eq('employees.user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedRequests: LeaveRequest[] = data?.map(lr => ({
        id: lr.id,
        employeeId: lr.employee_id,
        leaveTypeId: lr.leave_type_id,
        startDate: lr.start_date,
        endDate: lr.end_date,
        days: lr.days,
        reason: lr.reason || '',
        status: lr.status as 'pending' | 'approved' | 'rejected',
        appliedDate: lr.applied_date,
        approvedBy: lr.approved_by,
        approvedDate: lr.approved_date,
        isPaid: lr.is_paid
      })) || [];

      setLeaveRequests(transformedRequests);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      toast({
        title: "Error",
        description: "Failed to load leave requests.",
        variant: "destructive",
      });
    }
  };

  // Fetch absence records from database
  const fetchAbsenceRecords = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('absence_records')
        .select('*')
        .order('created_date', { ascending: false });

      if (error) throw error;

      const transformedRecords: AbsenceRecord[] = data?.map(ar => ({
        id: ar.id,
        employeeId: ar.employee_id,
        date: ar.date,
        reason: ar.reason,
        isApproved: ar.is_approved,
        isPaid: ar.is_paid,
        createdBy: ar.created_by,
        createdDate: ar.created_date
      })) || [];

      setAbsenceRecords(transformedRecords);
    } catch (error) {
      console.error('Error fetching absence records:', error);
      toast({
        title: "Error",
        description: "Failed to load absence records.",
        variant: "destructive",
      });
    }
  };

  // Add leave type
  const addLeaveType = async (leaveTypeData: Omit<LeaveType, 'id'>) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('leave_types')
        .insert({
          user_id: user.id,
          name: leaveTypeData.name,
          days_per_year: leaveTypeData.daysPerYear,
          carry_over_days: leaveTypeData.carryOverDays,
          color: leaveTypeData.color,
          is_paid: leaveTypeData.isPaid,
          requires_approval: leaveTypeData.requiresApproval
        });

      if (error) throw error;

      toast({
        title: "Leave type added",
        description: `${leaveTypeData.name} has been added successfully.`,
      });

      await fetchLeaveTypes();
    } catch (error) {
      console.error('Error adding leave type:', error);
      toast({
        title: "Error",
        description: "Failed to add leave type.",
        variant: "destructive",
      });
    }
  };

  // Submit leave request (renamed from submitLeaveRequest for consistency)
  const addLeaveRequest = async (requestData: Omit<LeaveRequest, 'id' | 'status' | 'appliedDate' | 'approvedBy' | 'approvedDate'>) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('leave_requests')
        .insert({
          employee_id: requestData.employeeId,
          leave_type_id: requestData.leaveTypeId,
          start_date: requestData.startDate,
          end_date: requestData.endDate,
          days: requestData.days,
          reason: requestData.reason,
          is_paid: requestData.isPaid
        });

      if (error) throw error;

      toast({
        title: "Leave request submitted",
        description: "Leave request has been submitted for approval.",
      });

      await fetchLeaveRequests();
    } catch (error) {
      console.error('Error submitting leave request:', error);
      toast({
        title: "Error",
        description: "Failed to submit leave request.",
        variant: "destructive",
      });
    }
  };

  // Keep the original method name for backward compatibility
  const submitLeaveRequest = addLeaveRequest;

  // Update leave request (for approvals/rejections)
  const updateLeaveRequest = async (id: string, updates: Partial<LeaveRequest>) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('leave_requests')
        .update({
          status: updates.status,
          approved_by: updates.approvedBy,
          approved_date: updates.approvedDate,
          is_paid: updates.isPaid
        })
        .eq('id', id);

      if (error) throw error;

      await fetchLeaveRequests();
    } catch (error) {
      console.error('Error updating leave request:', error);
      toast({
        title: "Error",
        description: "Failed to update leave request.",
        variant: "destructive",
      });
    }
  };

  // Approve/reject leave request (keep for backward compatibility)
  const updateLeaveRequestStatus = async (id: string, status: 'approved' | 'rejected', approvedBy: string) => {
    await updateLeaveRequest(id, {
      status,
      approvedBy,
      approvedDate: new Date().toISOString()
    });

    toast({
      title: `Leave request ${status}`,
      description: `Leave request has been ${status} successfully.`,
    });
  };

  // Add absence record
  const addAbsenceRecord = async (recordData: Omit<AbsenceRecord, 'id' | 'createdDate'>) => {
    try {
      const { error } = await supabase
        .from('absence_records')
        .insert({
          employee_id: recordData.employeeId,
          date: recordData.date,
          reason: recordData.reason,
          is_approved: recordData.isApproved,
          is_paid: recordData.isPaid,
          created_by: recordData.createdBy
        });

      if (error) throw error;

      await fetchAbsenceRecords();
    } catch (error) {
      console.error('Error adding absence record:', error);
      toast({
        title: "Error",
        description: "Failed to add absence record.",
        variant: "destructive",
      });
    }
  };

  // Update absence record
  const updateAbsenceRecord = async (id: string, updates: Partial<AbsenceRecord>) => {
    try {
      const { error } = await supabase
        .from('absence_records')
        .update({
          is_approved: updates.isApproved,
          is_paid: updates.isPaid
        })
        .eq('id', id);

      if (error) throw error;

      await fetchAbsenceRecords();
    } catch (error) {
      console.error('Error updating absence record:', error);
      toast({
        title: "Error",
        description: "Failed to update absence record.",
        variant: "destructive",
      });
    }
  };

  // Calculate days between two dates
  const calculateDaysBetween = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // Include both start and end date
    return Math.max(0, dayDiff);
  };

  // Get unpaid leave days for an employee
  const getUnpaidLeaveDays = (employeeId: string, month: number, year: number): number => {
    return leaveRequests
      .filter(req => {
        const requestDate = new Date(req.startDate);
        return req.employeeId === employeeId && 
               req.status === 'approved' && 
               req.isPaid === false &&
               requestDate.getMonth() === month &&
               requestDate.getFullYear() === year;
      })
      .reduce((total, req) => total + req.days, 0);
  };

  // Get leave balance for an employee and leave type
  const getLeaveBalance = (employeeId: string, leaveTypeId: string) => {
    const leaveType = leaveTypes.find(lt => lt.id === leaveTypeId);
    if (!leaveType) return { totalDays: 0, usedDays: 0, remainingDays: 0 };

    const usedDays = leaveRequests
      .filter(req => 
        req.employeeId === employeeId && 
        req.leaveTypeId === leaveTypeId && 
        req.status === 'approved'
      )
      .reduce((total, req) => total + req.days, 0);

    const remainingDays = leaveType.daysPerYear - usedDays;

    return {
      totalDays: leaveType.daysPerYear,
      usedDays,
      remainingDays: Math.max(0, remainingDays)
    };
  };

  // Load data when user changes
  useEffect(() => {
    if (user) {
      setLoading(true);
      Promise.all([fetchLeaveTypes(), fetchLeaveRequests(), fetchAbsenceRecords()]).finally(() => {
        setLoading(false);
      });
    }
  }, [user]);

  return {
    leaveTypes,
    leaveRequests,
    absenceRecords,
    loading,
    addLeaveType,
    addLeaveRequest,
    submitLeaveRequest,
    updateLeaveRequest,
    updateLeaveRequestStatus,
    addAbsenceRecord,
    updateAbsenceRecord,
    calculateDaysBetween,
    getUnpaidLeaveDays,
    getLeaveBalance,
    refetch: () => Promise.all([fetchLeaveTypes(), fetchLeaveRequests(), fetchAbsenceRecords()])
  };
};
