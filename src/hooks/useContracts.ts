import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type Contract = {
  id: string;
  user_id: string;
  employee_id: string;
  contract_type: 'fixed_term' | 'casual' | 'consultancy';
  start_date: string; // ISO date
  end_date: string;   // ISO date
  pay_type: 'monthly' | 'daily' | 'hourly';
  rate: number;
  currency: string;
  status: 'draft' | 'active' | 'suspended' | 'ended' | 'terminated';
  created_at?: string;
  updated_at?: string;
};

export function useContracts(employeeId: string | null) {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContracts = useCallback(async () => {
    if (!employeeId) return;
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from('contracts' as any)
      .select('*')
      .eq('employee_id', employeeId)
      .order('start_date', { ascending: false });
    if (error) {
      setError(error.message);
    } else {
      setContracts((data as any) || []);
    }
    setLoading(false);
  }, [employeeId]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const createContract = useCallback(async (payload: Partial<Contract>) => {
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) throw new Error('Not authenticated');
    const insert = {
      user_id: userId,
      employee_id: employeeId,
      contract_type: 'fixed_term',
      pay_type: 'monthly',
      currency: 'ZMW',
      status: 'active',
      ...payload,
    };
    const { error } = await supabase.from('contracts' as any).insert(insert);
    if (error) throw error;
    await fetchContracts();
  }, [employeeId, fetchContracts]);

  const updateContract = useCallback(async (id: string, updates: Partial<Contract>) => {
    const { error } = await supabase
      .from('contracts' as any)
      .update(updates)
      .eq('id', id);
    if (error) throw error;
    await fetchContracts();
  }, [fetchContracts]);

  const endContract = useCallback(async (id: string, endDate: string) => {
    const { error } = await supabase
      .from('contracts' as any)
      .update({ status: 'ended', end_date: endDate })
      .eq('id', id);
    if (error) throw error;
    await fetchContracts();
  }, [fetchContracts]);

  return { contracts, loading, error, fetchContracts, createContract, updateContract, endContract } as const;
}
