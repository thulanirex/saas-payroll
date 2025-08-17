
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { CompanyInformation } from '@/types/globalSettings';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const CompanySettings = () => {
  const { settings, updateCompanyInfo, loading } = useGlobalSettings();
  const { user } = useAuth();
  const { toast } = useToast();
  const [companyInfo, setCompanyInfo] = useState<CompanyInformation>(settings.companyInformation);
  const [uploading, setUploading] = useState(false);

  // Update local state when settings change
  useEffect(() => {
    setCompanyInfo(settings.companyInformation);
  }, [settings.companyInformation]);

  const handleInputChange = (field: keyof CompanyInformation, value: string) => {
    setCompanyInfo({
      ...companyInfo,
      [field]: value
    });
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      if (!user) {
        throw new Error('You must be logged in to upload files.');
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/logo.${fileExt}`;

      // Upload file to storage
      const { error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data } = supabase.storage
        .from('company-logos')
        .getPublicUrl(filePath);

      // Update company info with logo URL
      setCompanyInfo({
        ...companyInfo,
        logo: data.publicUrl
      });

      toast({
        title: "Logo uploaded successfully",
        description: "Your company logo has been uploaded.",
      });
    } catch (error: any) {
      toast({
        title: "Error uploading logo",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      await updateCompanyInfo(companyInfo);
      toast({
        title: "Company information saved",
        description: "Changes will appear on all future payslips.",
      });
    } catch (error: any) {
      toast({
        title: "Error saving company information",
        description: error.message || "Failed to save company information.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading company information...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Company Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="company-name">Company Name</Label>
            <Input 
              id="company-name" 
              value={companyInfo.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter company name" 
            />
          </div>
          <div>
            <Label htmlFor="tax-number">Tax Identification Number</Label>
            <Input 
              id="tax-number" 
              value={companyInfo.taxNumber}
              onChange={(e) => handleInputChange('taxNumber', e.target.value)}
              placeholder="TPIN: XXXXXXXXX" 
            />
          </div>
          <div>
            <Label htmlFor="address">Address</Label>
            <Input 
              id="address" 
              value={companyInfo.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Company address" 
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone Number</Label>
            <Input 
              id="phone" 
              value={companyInfo.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="Company phone" 
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              value={companyInfo.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="Company email" 
            />
          </div>
          <div>
            <Label htmlFor="website">Website</Label>
            <Input 
              id="website" 
              value={companyInfo.website}
              onChange={(e) => handleInputChange('website', e.target.value)}
              placeholder="Company website" 
            />
          </div>
        </div>
        
        <div>
          <Label htmlFor="logo">Company Logo</Label>
          <div className="space-y-2">
            <Input 
              id="logo" 
              type="file" 
              accept="image/*" 
              onChange={handleLogoUpload}
              disabled={uploading}
            />
            <p className="text-sm text-gray-500">Upload company logo for payslips</p>
            {companyInfo.logo && (
              <div className="mt-2">
                <img 
                  src={companyInfo.logo} 
                  alt="Company Logo" 
                  className="h-16 w-auto border rounded"
                />
              </div>
            )}
          </div>
        </div>
        
        <Button 
          onClick={handleSave} 
          className="bg-blue-600 hover:bg-blue-700"
          disabled={uploading || loading}
        >
          {uploading ? 'Uploading...' : 'Save Company Information'}
        </Button>
      </CardContent>
    </Card>
  );
};
