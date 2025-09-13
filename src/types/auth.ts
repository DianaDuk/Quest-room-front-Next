export interface User {
  id: number;
  email: string;
  name: string;
  surname: string;
  password: string;
  phone: string;
  role: "user" | "admin";
}

export interface RegisterDto {
  email: string;
  password: string;
  name: string;
  surname: string;
  phone?: string;
  agree: boolean;
}

export interface LoginDto {
  email: string;
  password: string;
}