export interface SignupRequest {
  full_name: string;
  email: string;
  password: string;
  role: 'customer' | 'admin';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserInfo {
  id: number;
  role: 'customer' | 'admin';
  email: string;
  full_name: string;
}

export interface LoginResponse {
  token: string;
  expires_in: number;
  user: UserInfo;
}

export interface SignupResponse {
  id: number;
  full_name: string;
  email: string;
  role: 'customer' | 'admin';
  created_at: string;
}
