export interface User {
  id: number;
  email: string;
  full_name?: string | null;
  is_active: boolean;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}
