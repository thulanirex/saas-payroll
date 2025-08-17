
export interface EmployeeDocument {
  id: string;
  employeeId: string;
  documentType: 'contract' | 'cv' | 'certificate' | 'id_copy' | 'qualification' | 'performance_review' | 'other';
  documentName: string;
  fileUrl: string;
  fileSize?: number;
  mimeType?: string;
  uploadedBy: string;
  uploadedAt: string;
  notes?: string;
  isActive: boolean;
}

export interface EmployeeQualification {
  id: string;
  employeeId: string;
  qualificationType: 'degree' | 'diploma' | 'certificate' | 'license' | 'training';
  institution: string;
  qualificationName: string;
  fieldOfStudy?: string;
  gradeOrScore?: string;
  startDate?: string;
  completionDate?: string;
  expiryDate?: string;
  isVerified: boolean;
  verificationDate?: string;
  verificationNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeWorkHistory {
  id: string;
  employeeId: string;
  companyName: string;
  positionTitle: string;
  department?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  jobDescription?: string;
  reasonForLeaving?: string;
  supervisorName?: string;
  supervisorContact?: string;
  salaryRange?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeEmergencyContact {
  id: string;
  employeeId: string;
  contactName: string;
  relationship: string;
  primaryPhone: string;
  secondaryPhone?: string;
  email?: string;
  address?: string;
  isPrimaryContact: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeNote {
  id: string;
  employeeId: string;
  noteType: 'general' | 'performance' | 'disciplinary' | 'achievement' | 'training';
  subject: string;
  content: string;
  isConfidential: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}
