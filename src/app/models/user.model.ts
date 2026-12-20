export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface SignupData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResult {
  success: boolean;
  message?: string;
}