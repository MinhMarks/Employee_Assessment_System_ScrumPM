// Type definitions cho ứng dụng

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  department: string;
  position: string;
  role: "supervisor" | "employee";
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Employee {
  _id: string;
  username: string;
  fullName: string;
  email: string;
  department: string;
  position: string;
  role: "supervisor" | "employee";
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentCriteria {
  key: string;
  label: string;
  score: number;
}

export interface Assessment {
  _id: string;
  employee: string | Employee;
  supervisor: string | User;
  period: "biweekly" | "monthly" | "quarterly" | "yearly";
  cycleLabel: string;
  criteria: AssessmentCriteria[];
  comment?: string;
  nextGoals?: string;
  overall: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssessmentData {
  employee: string;
  period: "biweekly" | "monthly" | "quarterly" | "yearly";
  cycleLabel: string;
  criteria?: AssessmentCriteria[];
  comment?: string;
  nextGoals?: string;
  overall?: number;
}
