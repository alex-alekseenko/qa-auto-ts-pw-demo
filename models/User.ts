export interface User {
  email: string;
  password: string;
  displayName: string;
  workspaceName: string;
}

export interface AuthState {
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
}
