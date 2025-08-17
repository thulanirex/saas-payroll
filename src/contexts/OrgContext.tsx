import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type Organization = { id: string; name: string };

type OrgContextType = {
  organizations: Organization[];
  activeOrgId: string | null;
  setActiveOrgId: (id: string | null) => void;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createOrg: (name: string) => Promise<string>;
};

const OrgContext = createContext<OrgContextType | undefined>(undefined);

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [activeOrgId, setActiveOrgId] = useState<string | null>(() => {
    return localStorage.getItem('activeOrgId');
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    // Get orgs for current user via memberships
    const { data: auth } = await supabase.auth.getUser();
    const uid = auth.user?.id;
    if (!uid) {
      setOrganizations([]);
      setActiveOrgId(null);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('organization_members')
      .select('organization_id, organizations!inner(id, name)')
      .eq('user_id', uid);
    if (error) setError(error.message);
    const orgs: Organization[] = (data || []).map((r: any) => ({ id: r.organizations.id, name: r.organizations.name }));
    setOrganizations(orgs);
    // Keep active if still present, else pick first or null
    setActiveOrgId(prev => {
      const next = (prev && orgs.some(o => o.id === prev)) ? prev : (orgs[0]?.id ?? null);
      if (next) localStorage.setItem('activeOrgId', next); else localStorage.removeItem('activeOrgId');
      return next;
    });
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (activeOrgId) localStorage.setItem('activeOrgId', activeOrgId); else localStorage.removeItem('activeOrgId');
  }, [activeOrgId]);

  const createOrg = useCallback(async (name: string) => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error('Not authenticated');
    const { data, error } = await (supabase as any)
      .from('organizations')
      .insert({ name })
      .select('id')
      .single();
    if (error) throw error;
    await refresh();
    if (data?.id) setActiveOrgId(data.id);
    return data?.id as string;
  }, [refresh]);

  const value = useMemo(() => ({ organizations, activeOrgId, setActiveOrgId, loading, error, refresh, createOrg }), [organizations, activeOrgId, loading, error, refresh, createOrg]);

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrg() {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error('useOrg must be used within OrgProvider');
  return ctx;
}
