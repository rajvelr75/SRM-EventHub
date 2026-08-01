export interface User {
  id: string;
  fullName: string;
  username: string;
  role: 'ADMIN' | 'VIEWER';
  status: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
  message?: string;
}
