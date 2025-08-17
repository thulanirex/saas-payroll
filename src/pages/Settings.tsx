
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TaxBandEditor } from "@/components/TaxBandEditor";
import { useTaxSettings } from "@/hooks/useTaxSettings";
import { useToast } from "@/hooks/use-toast";
import { GlobalSettingsManager } from "@/components/GlobalSettingsManager";
import { CompanySettings } from "@/components/CompanySettings";
import { TemplateManager } from "@/components/TemplateManager";
import { StatutoryContributionsSettings } from "@/components/StatutoryContributionsSettings";
import { useState } from "react";

const Settings = () => {
  const { taxBands, updateTaxBands, resetToDefaults, isLoading } = useTaxSettings();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("company");

  const handleTaxBandsUpdate = (newBands: any) => {
    updateTaxBands(newBands);
  };

  const handleReset = () => {
    resetToDefaults();
  };

  const tabs = [
    { value: "company", label: "Company" },
    { value: "global", label: "Global Settings" },
    { value: "tax", label: "Tax Settings" },
    { value: "payroll", label: "Payroll" },
    { value: "templates", label: "Templates" },
    { value: "appearance", label: "Appearance" }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-600 mt-2">Manage your company settings and configurations</p>
      </div>
      
      {/* Mobile dropdown selector */}
      <div className="block md:hidden mb-6">
        <Label htmlFor="tab-select" className="block text-sm font-medium text-gray-700 mb-2">
          Select Section
        </Label>
        <Select value={activeTab} onValueChange={setActiveTab}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a section" />
          </SelectTrigger>
          <SelectContent>
            {tabs.map((tab) => (
              <SelectItem key={tab.value} value={tab.value}>
                {tab.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        {/* Desktop tabs - hidden on mobile */}
        <TabsList className="hidden md:grid w-full grid-cols-6">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="company">
          <CompanySettings />
        </TabsContent>

        <TabsContent value="global">
          <div className="block md:hidden mb-4">
            <p className="text-sm text-gray-600">Use the tabs below to navigate Global Settings sections</p>
          </div>
          <GlobalSettingsManager />
        </TabsContent>

        <TabsContent value="tax">
          <div className="space-y-6">
            {isLoading ? (
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">Loading tax settings...</div>
                </CardContent>
              </Card>
            ) : (
              <>
                <TaxBandEditor
                  taxBands={taxBands}
                  onUpdate={handleTaxBandsUpdate}
                  onReset={handleReset}
                />
                <StatutoryContributionsSettings />
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="payroll">
          <Card>
            <CardHeader>
              <CardTitle>Payroll Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="pay-frequency">Pay Frequency</Label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option>Monthly</option>
                  <option>Bi-weekly</option>
                  <option>Weekly</option>
                </select>
              </div>
              <div>
                <Label htmlFor="pay-date">Default Pay Date</Label>
                <Input id="pay-date" type="number" min="1" max="31" defaultValue="30" />
                <p className="text-sm text-gray-500 mt-1">Day of the month for salary payments</p>
              </div>
              <Button className="bg-blue-600 hover:bg-blue-700">Save Payroll Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <TemplateManager />
        </TabsContent>

        <TabsContent value="appearance">
          <TemplateManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
