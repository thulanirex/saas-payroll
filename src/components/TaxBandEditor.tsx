
import { useState } from 'react';
import { TaxBand } from '@/types/employee';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface TaxBandEditorProps {
  taxBands: TaxBand[];
  onUpdate: (bands: TaxBand[]) => void;
  onReset: () => void;
}

export const TaxBandEditor = ({ taxBands, onUpdate, onReset }: TaxBandEditorProps) => {
  const [bands, setBands] = useState<TaxBand[]>(taxBands);

  const updateBand = (index: number, field: keyof TaxBand, value: number | null) => {
    const newBands = [...bands];
    newBands[index] = { ...newBands[index], [field]: value };
    setBands(newBands);
  };

  const handleSave = () => {
    onUpdate(bands);
  };

  const handleReset = () => {
    onReset();
    setBands(taxBands);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>PAYE Tax Bands Configuration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 pb-2 border-b border-gray-200">
          <div className="col-span-3">
            <Label className="text-sm font-semibold text-gray-700">Min Amount (ZMW)</Label>
          </div>
          <div className="col-span-3">
            <Label className="text-sm font-semibold text-gray-700">Max Amount (ZMW)</Label>
          </div>
          <div className="col-span-2">
            <Label className="text-sm font-semibold text-gray-700">Tax Rate (%)</Label>
          </div>
          <div className="col-span-4">
            <Label className="text-sm font-semibold text-gray-700">Range Summary</Label>
          </div>
        </div>

        {/* Tax Band Rows */}
        <div className="space-y-3">
          {bands.map((band, index) => (
            <div key={index} className="grid grid-cols-12 gap-4 items-center p-4 bg-gray-50 rounded-lg border">
              <div className="col-span-3">
                <Input
                  type="number"
                  value={band.min}
                  onChange={(e) => updateBand(index, 'min', parseFloat(e.target.value))}
                  min="0"
                  step="100"
                  className="h-9"
                />
              </div>
              <div className="col-span-3">
                <Input
                  type="number"
                  value={band.max || ''}
                  onChange={(e) => updateBand(index, 'max', e.target.value ? parseFloat(e.target.value) : null)}
                  min="0"
                  step="100"
                  placeholder={index === bands.length - 1 ? "No limit" : "Max amount"}
                  className="h-9"
                />
              </div>
              <div className="col-span-2">
                <Input
                  type="number"
                  value={band.rate}
                  onChange={(e) => updateBand(index, 'rate', parseFloat(e.target.value))}
                  min="0"
                  max="100"
                  step="0.1"
                  className="h-9"
                />
              </div>
              <div className="col-span-4">
                <div className="text-sm text-gray-600 bg-white px-3 py-2 rounded border">
                  {band.min.toLocaleString()} - {band.max ? band.max.toLocaleString() : '∞'} at {band.rate}%
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex gap-3 pt-4 border-t">
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
            Save Tax Bands
          </Button>
          <Button onClick={handleReset} variant="outline">
            Reset to Defaults
          </Button>
        </div>
        
        <div className="text-sm text-gray-600 bg-amber-50 border border-amber-200 p-4 rounded-lg">
          <strong className="text-amber-800">Note:</strong> Changes to tax bands will affect all future payroll calculations. 
          Make sure the bands don't overlap and cover all income ranges properly.
        </div>
      </CardContent>
    </Card>
  );
};
