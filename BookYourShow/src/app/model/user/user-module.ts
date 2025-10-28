export interface User {
  id?: number;       // auto-generated in backend
  name: string;      // Required field
  username?: string; // Username field
  email: string;     // Required field
  password?: string; // Optional for responses, required for registration
  phone: string;     // Required field
  avatar?: string;   // Optional: User profile image URL
  role?: string;     // User role (USER, ADMIN)
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  avatar?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token?: string;
  message: string;
  success: boolean;
}
