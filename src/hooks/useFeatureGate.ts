import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useFeatureGate(featureKey: string) {
  const [enabled, setEnabled] = useState<boolean>(false);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        // Ensure session exists
        const { data: auth } = await supabase.auth.getSession();
        if (!auth.session) {
          if (!cancelled) {
            setEnabled(false);
            setConfig(null);
            setLoading(false);
          }
          return;
        }

        // Query company_features for this feature.
        // Loosen typing since generated Database types may not include this table yet.
        const { data, error } = await (supabase as any)
          .from('company_features')
          .select('enabled, config')
          .eq('feature_key', featureKey)
          .maybeSingle();

        if (error) throw error;
        if (!cancelled) {
          const row = data as (null | { enabled?: boolean; config?: any });
          setEnabled(!!row?.enabled);
          setConfig(row?.config ?? null);
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message || 'Failed to load feature gate');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [featureKey]);

  return { enabled, config, isLoading: loading, error } as const;
}
