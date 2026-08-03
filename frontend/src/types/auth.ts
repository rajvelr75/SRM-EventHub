export interface User {
  id: string;
  fullName: string;
  username: string;
  role: 'ADMIN' | 'VIEWER' | 'SuperAdmin';
  status: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
  message?: string;
}
