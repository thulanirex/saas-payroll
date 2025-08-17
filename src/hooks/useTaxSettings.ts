
import { useState, useEffect } from 'react';
import { TaxBand } from '@/types/employee';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const DEFAULT_TAX_BANDS: TaxBand[] = [
  { min: 0, max: 4800, rate: 0 },
  { min: 4800, max: 8900, rate: 20 },
  { min: 8900, max: 15600, rate: 30 },
  { min: 15600, max: null, rate: 37.5 }
];

export const useTaxSettings = () => {
  const [taxBands, setTaxBands] = useState<TaxBand[]>(DEFAULT_TAX_BANDS);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadTaxSettings();
  }, []);

  const loadTaxSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('tax_settings')
        .select('setting_data')
        .eq('user_id', user.id)
        .eq('setting_type', 'paye_bands')
        .maybeSingle();

      if (error) {
        console.error('Error loading tax settings:', error);
        toast({
          title: "Error loading tax settings",
          description: "Using default settings instead.",
          variant: "destructive",
        });
      } else if (data) {
        // Type assertion with validation
        const loadedBands = data.setting_data as unknown as TaxBand[];
        if (Array.isArray(loadedBands) && loadedBands.every(band => 
          typeof band.min === 'number' && 
          typeof band.rate === 'number' && 
          (band.max === null || typeof band.max === 'number')
        )) {
          setTaxBands(loadedBands);
        } else {
          console.warn('Invalid tax bands data structure, using defaults');
          setTaxBands(DEFAULT_TAX_BANDS);
        }
      }
    } catch (error) {
      console.error('Error loading tax settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateTaxBands = async (newBands: TaxBand[]) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please log in to save tax settings.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from('tax_settings')
        .upsert({
          user_id: user.id,
          setting_type: 'paye_bands',
          setting_data: newBands as any, // Type assertion for JSON compatibility
          updated_at: new Date().toISOString(),
        });

      if (error) {
        console.error('Error saving tax settings:', error);
        toast({
          title: "Error saving tax settings",
          description: error.message,
          variant: "destructive",
        });
      } else {
        setTaxBands(newBands);
        toast({
          title: "Tax settings saved",
          description: "Your tax band settings have been saved successfully.",
        });
      }
    } catch (error) {
      console.error('Error saving tax settings:', error);
      toast({
        title: "Error saving tax settings",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  const resetToDefaults = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please log in to reset tax settings.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from('tax_settings')
        .delete()
        .eq('user_id', user.id)
        .eq('setting_type', 'paye_bands');

      if (error) {
        console.error('Error resetting tax settings:', error);
        toast({
          title: "Error resetting tax settings",
          description: error.message,
          variant: "destructive",
        });
      } else {
        setTaxBands(DEFAULT_TAX_BANDS);
        toast({
          title: "Tax settings reset",
          description: "Tax bands have been reset to default values.",
        });
      }
    } catch (error) {
      console.error('Error resetting tax settings:', error);
      toast({
        title: "Error resetting tax settings",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  return {
    taxBands,
    updateTaxBands,
    resetToDefaults,
    isLoading
  };
};
