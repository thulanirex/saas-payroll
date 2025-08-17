import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useOrg } from '@/contexts/OrgContext';

export type ContractTemplate = {
  id: string;
  user_id: string;
  organization_id?: string | null;
  name: string;
  content: string; // with {{placeholders}}
  variables?: any;
  created_at?: string;
  updated_at?: string;
};

export function useContractTemplates() {
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { activeOrgId } = useOrg();

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    setError(null);
    const base = (supabase as any)
      .from('contract_templates')
      .select('id, user_id, organization_id, name, content, variables, created_at, updated_at')
      .order('created_at', { ascending: false });
    let query = base;
    if (activeOrgId) {
      query = query.eq('organization_id', activeOrgId);
    } else {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth.user?.id;
      if (userId) query = query.eq('user_id', userId);
    }
    const { data, error } = await query;
    if (error) setError(error.message);
    setTemplates(((data as unknown) as ContractTemplate[]) || []);
    setLoading(false);
  }, [activeOrgId]);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  const createTemplate = useCallback(async (payload: Partial<ContractTemplate>) => {
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) throw new Error('Not authenticated');
    const insert = {
      user_id: userId,
      organization_id: activeOrgId ?? null,
      name: 'Untitled',
      content: '',
      variables: {},
      ...payload,
    };
    const { error } = await (supabase as any).from('contract_templates').insert(insert);
    if (error) throw error;
    await fetchTemplates();
  }, [fetchTemplates, activeOrgId]);

  const updateTemplate = useCallback(async (id: string, updates: Partial<ContractTemplate>) => {
    const { error } = await (supabase as any)
      .from('contract_templates')
      .update(updates)
      .eq('id', id);
    if (error) throw error;
    await fetchTemplates();
  }, [fetchTemplates]);

  const deleteTemplate = useCallback(async (id: string) => {
    const { error } = await (supabase as any)
      .from('contract_templates')
      .delete()
      .eq('id', id);
    if (error) throw error;
    await fetchTemplates();
  }, [fetchTemplates]);

  return { templates, loading, error, fetchTemplates, createTemplate, updateTemplate, deleteTemplate } as const;
}
