
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_STATUTORY_SETTINGS, saveStatutorySettings } from "@/utils/zambianTax";
import { supabase } from '@/integrations/supabase/client';

export const StatutoryContributionsSettings = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState(DEFAULT_STATUTORY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load current settings
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('tax_settings')
        .select('setting_data')
        .eq('user_id', user.id)
        .eq('setting_type', 'statutory_contributions')
        .maybeSingle();

      if (error) {
        console.error('Error loading statutory settings:', error);
      } else if (data && data.setting_data && typeof data.setting_data === 'object') {
        setSettings({ ...DEFAULT_STATUTORY_SETTINGS, ...data.setting_data });
      }
    } catch (error) {
      console.error('Error loading statutory settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await saveStatutorySettings(settings);
      toast({
        title: "Settings saved",
        description: "Statutory contribution settings have been updated successfully.",
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Error",
        description: "Failed to save statutory contribution settings.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings(DEFAULT_STATUTORY_SETTINGS);
    toast({
      title: "Settings reset",
      description: "Statutory contribution settings have been reset to defaults.",
    });
  };

  const updateNapsaSetting = (field: string, value: number) => {
    setSettings(prev => ({
      ...prev,
      napsa: {
        ...prev.napsa,
        [field]: value
      }
    }));
  };

  const updateNhimaSetting = (field: string, value: number) => {
    setSettings(prev => ({
      ...prev,
      nhima: {
        ...prev.nhima,
        [field]: value
      }
    }));
  };

  const updateWcfSetting = (field: string, value: number) => {
    setSettings(prev => ({
      ...prev,
      wcf: {
        ...prev.wcf,
        [field]: value
      }
    }));
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading statutory contribution settings...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Statutory Contribution Settings</CardTitle>
        <p className="text-sm text-gray-600">Configure contribution rates and ceilings for NAPSA, NHIMA, and WCF</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* NAPSA Settings */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">NAPSA (National Pension Scheme Authority)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="napsa-employee-rate">Employee Rate (%)</Label>
              <Input 
                id="napsa-employee-rate"
                type="number"
                step="0.1"
                value={settings.napsa.employeeRate}
                onChange={(e) => updateNapsaSetting('employeeRate', Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">Standard: 5%</p>
            </div>
            <div>
              <Label htmlFor="napsa-employer-rate">Employer Rate (%)</Label>
              <Input 
                id="napsa-employer-rate"
                type="number"
                step="0.1"
                value={settings.napsa.employerRate}
                onChange={(e) => updateNapsaSetting('employerRate', Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">Standard: 5%</p>
            </div>
            <div>
              <Label htmlFor="napsa-max-monthly">Max Monthly Combined (ZMW)</Label>
              <Input 
                id="napsa-max-monthly"
                type="number"
                step="0.01"
                value={settings.napsa.maxMonthlyContribution}
                onChange={(e) => updateNapsaSetting('maxMonthlyContribution', Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">2025: ZMW 3,416.40</p>
            </div>
            <div>
              <Label htmlFor="napsa-max-employee">Max Employee Contribution (ZMW)</Label>
              <Input 
                id="napsa-max-employee"
                type="number"
                step="0.01"
                value={settings.napsa.maxEmployeeContribution}
                onChange={(e) => updateNapsaSetting('maxEmployeeContribution', Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">2025: ZMW 1,708.20</p>
            </div>
            <div>
              <Label htmlFor="napsa-max-employer">Max Employer Contribution (ZMW)</Label>
              <Input 
                id="napsa-max-employer"
                type="number"
                step="0.01"
                value={settings.napsa.maxEmployerContribution}
                onChange={(e) => updateNapsaSetting('maxEmployerContribution', Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">2025: ZMW 1,708.20</p>
            </div>
          </div>
        </div>

        {/* NHIMA Settings */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">NHIMA (National Health Insurance Management Authority)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nhima-employee-rate">Employee Rate (%)</Label>
              <Input 
                id="nhima-employee-rate"
                type="number"
                step="0.1"
                value={settings.nhima.employeeRate}
                onChange={(e) => updateNhimaSetting('employeeRate', Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">Standard: 1%</p>
            </div>
            <div>
              <Label htmlFor="nhima-employer-rate">Employer Rate (%)</Label>
              <Input 
                id="nhima-employer-rate"
                type="number"
                step="0.1"
                value={settings.nhima.employerRate}
                onChange={(e) => updateNhimaSetting('employerRate', Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">Standard: 1%</p>
            </div>
          </div>
        </div>

        {/* WCF Settings */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Workers Compensation Fund</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="wcf-employer-rate">Employer Rate (%)</Label>
              <Input 
                id="wcf-employer-rate"
                type="number"
                step="0.1"
                value={settings.wcf.employerRate}
                onChange={(e) => updateWcfSetting('employerRate', Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">Standard: 1% (employer only)</p>
            </div>
          </div>
        </div>

        <div className="flex justify-between pt-4 border-t">
          <Button 
            variant="outline" 
            onClick={handleReset}
          >
            Reset to Defaults
          </Button>
          <Button 
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
