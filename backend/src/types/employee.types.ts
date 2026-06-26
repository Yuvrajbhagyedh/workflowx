export interface CreateEmployeeInput {
  email: string;
  fullName: string;
  phone?: string;
  departmentId?: number;
  managerId?: number;
  designation?: string;
  joiningDate?: string;
  experienceYears?: number;
  education?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  skillIds?: number[];
  basicSalary?: number;
  allowances?: number;
  deductions?: number;
}

export interface UpdateEmployeeInput {
  fullName?: string;
  phone?: string;
  departmentId?: number | null;
  managerId?: number | null;
  designation?: string;
  joiningDate?: string;
  experienceYears?: number;
  education?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}
