
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, CheckCircle, AlertCircle } from "lucide-react";

interface PayrollPeriodSelectorProps {
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  isPayrollProcessed: boolean;
  onProcessPayroll: () => void;
  processingPayroll: boolean;
}

const PayrollPeriodSelector: React.FC<PayrollPeriodSelectorProps> = ({
  selectedPeriod,
  onPeriodChange,
  isPayrollProcessed,
  onProcessPayroll,
  processingPayroll
}) => {
  const generatePeriodOptions = () => {
    const options = [];
    const currentDate = new Date();
    
    // Generate options for current year and previous year
    for (let year = currentDate.getFullYear(); year >= currentDate.getFullYear() - 1; year--) {
      for (let month = 11; month >= 0; month--) {
        const date = new Date(year, month);
        const periodString = `${date.toLocaleString('default', { month: 'long' })} ${year}`;
        options.push({
          value: periodString,
          label: periodString
        });
      }
    }
    
    return options;
  };

  const periodOptions = generatePeriodOptions();

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calendar className="h-5 w-5" />
          <span>Payroll Period</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Select value={selectedPeriod} onValueChange={onPeriodChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select payroll period" />
              </SelectTrigger>
              <SelectContent>
                {periodOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            {isPayrollProcessed ? (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">Processed</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-orange-600">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">Not Processed</span>
              </div>
            )}
          </div>
          
          {!isPayrollProcessed && (
            <Button 
              className="bg-blue-600 hover:bg-blue-700"
              onClick={onProcessPayroll}
              disabled={processingPayroll}
            >
              {processingPayroll ? 'Processing...' : 'Process Payroll'}
            </Button>
          )}
        </div>
        
        {isPayrollProcessed && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-700">
              <strong>Payroll has been processed for {selectedPeriod}.</strong> 
              <br />
              To reprocess this period, you would need to manually delete the existing records first.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PayrollPeriodSelector;
