/**
 * Domain models and API DTOs for DummyJSON authentication.
 */

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  image?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginResult {
  user: AuthUser;
  accessToken: string;
}

export interface SimulatedRegistrationResult {
  id: number;
  fullName: string;
  email: string;
}

export interface DummyJsonLoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender?: string;
  image?: string;
  accessToken: string;
  refreshToken: string;
}

export interface DummyJsonUserResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface DummyJsonUsersFilterResponse {
  users: DummyJsonUserResponse[];
  total: number;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isRestoringSession: boolean;
  isLoading: boolean;
  error: string | null;
}
