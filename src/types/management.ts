import type { UserRole } from "./auth";


export interface Shuttle {
  id: number;
  identifier: string;
  status: "IDLE" | "MAINTENANCE" | "OFFLINE";
  battery_percentage: number;
  updated_at: string;
}


export interface ManagedUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
}


export interface CreateUserRequest {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  role: "AUDITOR" | "TECHNICIAN";
}


export interface UpdateUserRequest {
  role?: "AUDITOR" | "TECHNICIAN";
  is_active?: boolean;
}


export interface ResetPasswordRequest {
  new_password: string;
}