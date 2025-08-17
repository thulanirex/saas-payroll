import jsPDF from 'jspdf';
import { Employee } from '@/types/employee';
import { calculatePayroll } from '@/utils/zambianTax';
import { PayslipTemplate, CompanyInformation } from '@/types/globalSettings';
import { LeaveType, LeaveRequest } from '@/types/leave';
import { calculateAllowanceAmount, calculateDeductionAmount, calculateTotalAllowances, calculateTotalDeductions, getEmployeeGrossSalary } from '@/utils/payrollCalculations';

// Helper function to compress and resize image with white background
const processImageForPDF = (imageUrl: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Set maximum dimensions for logo
      const maxWidth = 50;
      const maxHeight = 50;
      
      let { width, height } = img;
      
      // Calculate new dimensions maintaining aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      
      if (ctx) {
        // Fill with white background first
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, width, height);
        
        // Draw the image on top
        ctx.drawImage(img, 0, 0, width, height);
      }
      
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      resolve(compressedDataUrl);
    };
    
    img.onerror = () => {
      console.error('Failed to load logo image');
      reject(new Error('Failed to load logo'));
    };
    
    img.src = imageUrl;
  });
};

export const generatePayslipPDF = async (
  employee: Employee,
  period: string,
  template: PayslipTemplate,
  companyInfo: CompanyInformation,
  leaveTypes?: LeaveType[],
  leaveRequests?: LeaveRequest[]
) => {
  // Create PDF with A5 size in landscape orientation
  const pdf = new jsPDF('l', 'mm', 'a5');
  const pageWidth = 210; // A5 landscape width
  const pageHeight = 148; // A5 landscape height
  const margin = 10;
  const contentWidth = pageWidth - (margin * 2);
  let yPosition = margin;

  // Colors
  const greenColor = [34, 197, 94]; // Green for headers
  const redColor = [220, 38, 127]; // Red for deductions
  const grayColor = [156, 163, 175]; // Light gray for backgrounds

  // Header Section
  yPosition = 15;
  
  // Company Logo (left side)
  if (template.includeCompanyLogo && companyInfo.logo) {
    try {
      const optimizedLogo = await processImageForPDF(companyInfo.logo);
      pdf.addImage(optimizedLogo, 'JPEG', margin, yPosition - 5, 40, 40);
    } catch (error) {
      console.log('Logo could not be processed for PDF:', error);
    }
  }

  // Company Information (center-left)
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(18);
  pdf.setFont(undefined, 'bold');
  pdf.text(companyInfo.name, margin + 50, yPosition + 5);
  
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'normal');
  pdf.text(companyInfo.address, margin + 50, yPosition + 12);
  pdf.text(`TPIN: ${companyInfo.taxNumber} | Tel: ${companyInfo.phone} | Email: ${companyInfo.email}`, margin + 50, yPosition + 18);

  // PAYSLIP title (right aligned)
  pdf.setTextColor(34, 197, 94);
  pdf.setFontSize(28);
  pdf.setFont(undefined, 'bold');
  pdf.text('PAYSLIP', pageWidth - margin, yPosition + 5, { align: 'right' });
  
  pdf.setFontSize(14);
  pdf.setTextColor(0, 0, 0);
  pdf.setFont(undefined, 'normal');
  pdf.text(period, pageWidth - margin, yPosition + 18, { align: 'right' });

  yPosition += 35;

  // Three-column section boxes
  const boxWidth = (contentWidth - 20) / 3;
  const boxHeight = 25;
  
  // Employee Details Box
  pdf.setFillColor(greenColor[0], greenColor[1], greenColor[2]);
  pdf.rect(margin, yPosition, boxWidth, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont(undefined, 'bold');
  pdf.text('EMPLOYEE DETAILS', margin + 2, yPosition + 5);

  // Employee details content
  pdf.setFillColor(245, 245, 245);
  pdf.rect(margin, yPosition + 8, boxWidth, boxHeight - 8, 'F');
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'bold');
  pdf.text(`${employee.firstName} ${employee.lastName}`, margin + 2, yPosition + 13);
  pdf.setFont(undefined, 'normal');
  pdf.text(`Employee ID: ${employee.employeeNumber}`, margin + 2, yPosition + 17);
  pdf.text(`Department: ${employee.department}`, margin + 2, yPosition + 21);
  pdf.text(`Position: ${employee.position}`, margin + 2, yPosition + 25);

  // Payment Information Box
  const paymentX = margin + boxWidth + 10;
  
  pdf.setFillColor(greenColor[0], greenColor[1], greenColor[2]);
  pdf.rect(paymentX, yPosition, boxWidth, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont(undefined, 'bold');
  pdf.text('PAYMENT INFORMATION', paymentX + 2, yPosition + 5);

  pdf.setFillColor(245, 245, 245);
  pdf.rect(paymentX, yPosition + 8, boxWidth, boxHeight - 8, 'F');
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'normal');
  
  const paymentDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  pdf.text(`Payment Date: ${paymentDate}`, paymentX + 2, yPosition + 13);
  pdf.text('Payment Method: Bank Transfer', paymentX + 2, yPosition + 17);
  pdf.text(`Payroll Reference: ${period.replace(' ', '').toLowerCase()}${employee.employeeNumber}`, paymentX + 2, yPosition + 21);

  // Leave Information Box (if enabled)
  if (template.showLeaveInformation && leaveTypes && leaveRequests) {
    const leaveX = paymentX + boxWidth + 10;
    
    pdf.setFillColor(greenColor[0], greenColor[1], greenColor[2]);
    pdf.rect(leaveX, yPosition, boxWidth, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'bold');
    pdf.text('LEAVE INFORMATION', leaveX + 2, yPosition + 5);

    pdf.setFillColor(245, 245, 245);
    pdf.rect(leaveX, yPosition + 8, boxWidth, boxHeight - 8, 'F');
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(9);
    pdf.setFont(undefined, 'normal');
    
    // Calculate leave for this period
    const [monthName, year] = period.split(' ');
    const monthIndex = new Date(`${monthName} 1, ${year}`).getMonth();
    
    const currentMonthLeave = leaveRequests.filter(req => {
      const reqDate = new Date(req.startDate);
      return req.employeeId === employee.id && 
             req.status === 'approved' &&
             reqDate.getMonth() === monthIndex &&
             reqDate.getFullYear() === parseInt(year);
    });

    const totalLeaveDays = currentMonthLeave.reduce((total, req) => total + req.days, 0);
    
    // Calculate YTD leave
    const ytdLeave = leaveRequests.filter(req => {
      const reqDate = new Date(req.startDate);
      return req.employeeId === employee.id && 
             req.status === 'approved' &&
             reqDate.getFullYear() === parseInt(year);
    }).reduce((total, req) => total + req.days, 0);

    const totalAnnualLeave = leaveTypes.reduce((total, type) => total + type.daysPerYear, 0);
    const leaveRemaining = totalAnnualLeave - ytdLeave;
    
    pdf.text(`Leave Days Taken (YTD): ${ytdLeave} days`, leaveX + 2, yPosition + 13);
    pdf.text(`Leave Days Accrued (YTD): ${totalAnnualLeave} days`, leaveX + 2, yPosition + 17);
    pdf.text(`Leave Days Remaining: ${Math.max(0, leaveRemaining)} days`, leaveX + 2, yPosition + 21);
  }

  yPosition += 35;

  // Calculate payroll data
  const totalAllowances = calculateTotalAllowances(employee.allowances, employee.salary);
  const totalDeductions = calculateTotalDeductions(employee.deductions, employee.salary);
  const grossSalary = getEmployeeGrossSalary(employee);
  const payrollCalculation = await calculatePayroll(employee.salary, totalAllowances, totalDeductions);

  // Earnings and Deductions tables side by side
  const tableWidth = (contentWidth - 20) / 2;
  const earningsX = margin;
  const deductionsX = margin + tableWidth + 20;

  // Earnings Table
  pdf.setFillColor(greenColor[0], greenColor[1], greenColor[2]);
  pdf.rect(earningsX, yPosition, tableWidth, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont(undefined, 'bold');
  pdf.text('EARNINGS', earningsX + 2, yPosition + 5);
  
  yPosition += 10;
  
  // Table headers
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'bold');
  pdf.text('Description', earningsX + 2, yPosition);
  pdf.text('Amount', earningsX + tableWidth - 2, yPosition, { align: 'right' });
  
  yPosition += 5;
  pdf.setFont(undefined, 'normal');
  
  // Basic Salary
  pdf.text('Basic Salary', earningsX + 2, yPosition);
  pdf.text(`K ${employee.salary.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, earningsX + tableWidth - 2, yPosition, { align: 'right' });
  yPosition += 4;
  
  // Allowances
  employee.allowances.forEach((allowance) => {
    const amount = calculateAllowanceAmount(allowance, employee.salary);
    pdf.text(allowance.name, earningsX + 2, yPosition);
    pdf.text(`K ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, earningsX + tableWidth - 2, yPosition, { align: 'right' });
    yPosition += 4;
  });
  
  // Total Earnings
  pdf.setDrawColor(0, 0, 0);
  pdf.line(earningsX + 2, yPosition, earningsX + tableWidth - 2, yPosition);
  yPosition += 3;
  pdf.setFont(undefined, 'bold');
  pdf.text('Total Earnings', earningsX + 2, yPosition);
  pdf.text(`K ${grossSalary.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, earningsX + tableWidth - 2, yPosition, { align: 'right' });

  // Deductions Table
  yPosition = 85; // Reset position for deductions table
  
  pdf.setFillColor(redColor[0], redColor[1], redColor[2]);
  pdf.rect(deductionsX, yPosition, tableWidth, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont(undefined, 'bold');
  pdf.text('DEDUCTIONS', deductionsX + 2, yPosition + 5);
  
  yPosition += 10;
  
  // Table headers
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'bold');
  pdf.text('Description', deductionsX + 2, yPosition);
  pdf.text('Amount', deductionsX + tableWidth - 2, yPosition, { align: 'right' });
  
  yPosition += 5;
  pdf.setFont(undefined, 'normal');
  
  // Statutory Deductions
  pdf.text('PAYE', deductionsX + 2, yPosition);
  pdf.text(`K ${payrollCalculation.paye.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, deductionsX + tableWidth - 2, yPosition, { align: 'right' });
  yPosition += 4;
  
  pdf.text('NAPSA', deductionsX + 2, yPosition);
  pdf.text(`K ${payrollCalculation.napsa.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, deductionsX + tableWidth - 2, yPosition, { align: 'right' });
  yPosition += 4;
  
  pdf.text('NHIMA', deductionsX + 2, yPosition);
  pdf.text(`K ${payrollCalculation.nhima.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, deductionsX + tableWidth - 2, yPosition, { align: 'right' });
  yPosition += 4;
  
  // Other Deductions
  employee.deductions.forEach((deduction) => {
    const amount = calculateDeductionAmount(deduction, employee.salary);
    pdf.text(deduction.name, deductionsX + 2, yPosition);
    pdf.text(`K ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, deductionsX + tableWidth - 2, yPosition, { align: 'right' });
    yPosition += 4;
  });
  
  // Total Deductions
  pdf.line(deductionsX + 2, yPosition, deductionsX + tableWidth - 2, yPosition);
  yPosition += 3;
  pdf.setFont(undefined, 'bold');
  pdf.text('Total Deductions', deductionsX + 2, yPosition);
  pdf.text(`K ${payrollCalculation.totalDeductions.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, deductionsX + tableWidth - 2, yPosition, { align: 'right' });

  return pdf;
};

export const downloadPayslipPDF = async (
  employee: Employee, 
  period: string, 
  template: PayslipTemplate,
  companyInfo: CompanyInformation,
  leaveTypes?: LeaveType[],
  leaveRequests?: LeaveRequest[]
) => {
  const pdf = await generatePayslipPDF(employee, period, template, companyInfo, leaveTypes, leaveRequests);
  const fileName = `Payslip_${employee.firstName}_${employee.lastName}_${period.replace(/\s+/g, '_')}.pdf`;
  pdf.save(fileName);
};

export const downloadBulkPayslips = async (
  employees: Employee[], 
  period: string, 
  template: PayslipTemplate,
  companyInfo: CompanyInformation,
  leaveTypes?: LeaveType[],
  leaveRequests?: LeaveRequest[]
) => {
  for (let i = 0; i < employees.length; i++) {
    const employee = employees[i];
    setTimeout(async () => {
      await downloadPayslipPDF(employee, period, template, companyInfo, leaveTypes, leaveRequests);
    }, i * 500);
  }
};
