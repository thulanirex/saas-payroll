
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { useToast } from '@/hooks/use-toast';
import { PayslipTemplate } from '@/types/globalSettings';
import { Check, Settings, Eye } from 'lucide-react';
import { useState } from 'react';

export const TemplateManager = () => {
  const { settings, setDefaultTemplate, updateSettings } = useGlobalSettings();
  const { toast } = useToast();
  const [previewTemplate, setPreviewTemplate] = useState<PayslipTemplate | null>(null);

  const updateTemplate = (templateId: string, field: keyof PayslipTemplate, value: any) => {
    const updatedTemplates = settings.payslipTemplates.map(template =>
      template.id === templateId ? { ...template, [field]: value } : template
    );
    updateSettings({
      ...settings,
      payslipTemplates: updatedTemplates
    });
  };

  const handleSetDefault = (templateId: string) => {
    setDefaultTemplate(templateId);
    toast({
      title: "Default template updated",
      description: "This template will be used for all new payslips.",
    });
  };

  const getPreviewStyle = (template: PayslipTemplate) => {
    return {
      backgroundColor: template.secondaryColor,
      borderColor: template.primaryColor,
      borderWidth: '2px'
    };
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Payslip Templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {settings.payslipTemplates.map((template) => (
              <div key={template.id} className="border rounded-lg p-4">
                <div className="text-center mb-4">
                  <h4 className="font-medium mb-2 flex items-center justify-center gap-2">
                    {template.name}
                    {settings.defaultTemplateId === template.id && (
                      <Check className="h-4 w-4 text-green-600" />
                    )}
                  </h4>
                  <div 
                    className="w-full h-32 rounded mb-3 flex flex-col items-center justify-center p-2 text-xs"
                    style={getPreviewStyle(template)}
                  >
                    <div 
                      className="w-full h-6 rounded mb-2"
                      style={{ backgroundColor: template.primaryColor }}
                    ></div>
                    <div className="text-center space-y-1">
                      <div className="font-semibold" style={{ color: template.primaryColor }}>
                        {settings.companyInformation.name}
                      </div>
                      <div className="text-xs opacity-75">PAYSLIP Preview</div>
                      <div className="text-xs opacity-50">
                        {template.headerStyle} • {template.type}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Button 
                      size="sm" 
                      variant={settings.defaultTemplateId === template.id ? "default" : "outline"}
                      onClick={() => handleSetDefault(template.id)}
                      className="w-full"
                    >
                      {settings.defaultTemplateId === template.id ? "Default" : "Set as Default"}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => setPreviewTemplate(template)}
                      className="w-full"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Preview
                    </Button>
                  </div>
                </div>

                <div className="space-y-3 border-t pt-3">
                  <div>
                    <Label className="text-xs">Primary Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={template.primaryColor}
                        onChange={(e) => updateTemplate(template.id, 'primaryColor', e.target.value)}
                        className="w-12 h-8 p-1"
                      />
                      <Input
                        value={template.primaryColor}
                        onChange={(e) => updateTemplate(template.id, 'primaryColor', e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Secondary Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={template.secondaryColor}
                        onChange={(e) => updateTemplate(template.id, 'secondaryColor', e.target.value)}
                        className="text-xs"
                      />
                      <Input
                        value={template.secondaryColor}
                        onChange={(e) => updateTemplate(template.id, 'secondaryColor', e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Full Payslip Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-auto">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Payslip Preview - {previewTemplate.name}</CardTitle>
              <Button size="sm" variant="outline" onClick={() => setPreviewTemplate(null)}>
                Close Preview
              </Button>
            </CardHeader>
            <CardContent>
              <div className="payslip-preview bg-white p-6 border" style={{ fontFamily: 'Arial, sans-serif' }}>
                {/* Header Section */}
                <div 
                  className={`text-center mb-6 ${previewTemplate.headerStyle === 'modern' ? 'p-4 -m-6 mb-6' : ''}`}
                  style={previewTemplate.headerStyle === 'modern' ? { backgroundColor: previewTemplate.primaryColor, color: 'white' } : {}}
                >
                  <h1 
                    className="text-2xl font-bold mb-2" 
                    style={previewTemplate.headerStyle !== 'modern' ? { color: previewTemplate.primaryColor } : {}}
                  >
                    {settings.companyInformation.name}
                  </h1>
                  <p className="text-sm">{settings.companyInformation.address}</p>
                  <p className="text-sm">Phone: {settings.companyInformation.phone} | Email: {settings.companyInformation.email}</p>
                  <p className="text-sm">{settings.companyInformation.taxNumber}</p>
                </div>

                {/* Payslip Title */}
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold" style={{ color: previewTemplate.primaryColor }}>PAYSLIP</h2>
                  <p className="text-sm text-gray-600">May 2025</p>
                </div>

                {/* Employee Details Grid */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="font-bold text-sm mb-2" style={{ color: previewTemplate.primaryColor }}>EMPLOYEE DETAILS</h3>
                    <div className="space-y-1 text-xs">
                      <p><span className="font-medium">Employee ID:</span> C003</p>
                      <p><span className="font-medium">Department:</span> Management</p>
                      <p><span className="font-medium">Position:</span> General Worker</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm mb-2" style={{ color: previewTemplate.primaryColor }}>PAYMENT INFORMATION</h3>
                    <div className="space-y-1 text-xs">
                      <p><span className="font-medium">Payment Date:</span> 1 May 2025</p>
                      <p><span className="font-medium">Payment Method:</span> Cash Payment</p>
                      <p><span className="font-medium">Payroll Reference:</span> 8e9e2c35</p>
                    </div>
                  </div>
                </div>

                {/* Earnings and Deductions Grid */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  {/* Earnings */}
                  <div>
                    <h3 
                      className="font-bold text-sm mb-2 p-2 text-white text-center"
                      style={{ backgroundColor: previewTemplate.primaryColor }}
                    >
                      EARNINGS
                    </h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Basic Salary</span>
                        <span>K 1,200.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transport Allowance</span>
                        <span>K 800.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Housing Allowance</span>
                        <span>K 1,500.00</span>
                      </div>
                      <div className="border-t pt-2 font-bold flex justify-between">
                        <span>Total Earnings</span>
                        <span>K 3,500.00</span>
                      </div>
                    </div>
                  </div>

                  {/* Deductions */}
                  <div>
                    <h3 
                      className="font-bold text-sm mb-2 p-2 text-white text-center"
                      style={{ backgroundColor: '#dc2626' }}
                    >
                      DEDUCTIONS
                    </h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>PAYE</span>
                        <span>K 0.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>NAPSA</span>
                        <span>K 175.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>NHIMA</span>
                        <span>K 35.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Salary Advance</span>
                        <span>K 500.00</span>
                      </div>
                      <div className="border-t pt-2 font-bold flex justify-between">
                        <span>Total Deductions</span>
                        <span>K 710.00</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Leave Information */}
                {previewTemplate.showLeaveInformation && (
                  <div className="mb-6">
                    <h3 
                      className="font-bold text-sm mb-2 p-2 text-center"
                      style={{ backgroundColor: previewTemplate.secondaryColor, color: previewTemplate.primaryColor }}
                    >
                      LEAVE INFORMATION
                    </h3>
                    <div className="grid grid-cols-3 gap-4 text-xs">
                      <div className="text-center">
                        <span className="font-medium">Leave Days Taken (YTD):</span>
                        <p>5 days</p>
                      </div>
                      <div className="text-center">
                        <span className="font-medium">Leave Days Accrued (YTD):</span>
                        <p>12 days</p>
                      </div>
                      <div className="text-center">
                        <span className="font-medium">Leave Days Remaining:</span>
                        <p>7 days</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Summary */}
                <div className="border-t pt-4">
                  <h3 
                    className="font-bold text-sm mb-2 p-2 text-center"
                    style={{ backgroundColor: previewTemplate.secondaryColor, color: previewTemplate.primaryColor }}
                  >
                    PAYMENT SUMMARY
                  </h3>
                  <div className="grid grid-cols-3 gap-4 text-xs mb-4">
                    <div className="text-center">
                      <span className="font-medium">Gross Pay:</span>
                      <p>K 3,500.00</p>
                    </div>
                    <div className="text-center">
                      <span className="font-medium">Taxable Amount:</span>
                      <p>K 3,500.00</p>
                    </div>
                    <div className="text-center">
                      <span className="font-medium">Total Deductions:</span>
                      <p>K 710.00</p>
                    </div>
                  </div>
                  
                  {/* Net Pay - Highlighted */}
                  <div 
                    className="text-center p-4 rounded font-bold text-xl"
                    style={{ backgroundColor: previewTemplate.primaryColor, color: 'white' }}
                  >
                    Net Pay: K 2,790.00
                  </div>
                </div>

                {/* Tax Breakdown */}
                {previewTemplate.showTaxBreakdown && (
                  <div className="mt-4 text-xs text-gray-600">
                    <p><strong>Tax Calculation Details:</strong></p>
                    <p>PAYE calculated using Zambian tax bands: 0% (ZMW 0-4,800), 20% (ZMW 4,800-8,900), 30% (ZMW 8,900-15,600), 37.5% (above ZMW 15,600)</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
