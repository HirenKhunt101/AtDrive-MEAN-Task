export interface User {
  id?: number;
  username: string;
  password?: string;
  token?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    username: string;
    token: string;
  };
}
