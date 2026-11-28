export type UserRole =
  | "ADMIN"
  | "AUDITOR"
  | "TECHNICIAN";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
}

export interface TokenResponse {
  access: string;
  refresh: string;
}