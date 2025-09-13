"use server";

import { RegisterDto, LoginDto } from "@/types/auth";
import { cookies } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL as string;

export async function useRegister(data: RegisterDto) {
  const response = await fetch(`${API_URL}/auth/sign-up`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || "Ошибка при регистрации");
  }

  return result?.message || "Регистрация прошла успешно";
}

export async function useLogin(data: LoginDto) {
  const response = await fetch(`${API_URL}/auth/sign-in`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || "Ошибка при входе");
  }

   if (result?.token) {
    const cookieStore = await cookies(); 
    cookieStore.set({
      name: "token",
      value: result.token,
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24, 
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  return result.user; 
}


export async function useSendResetEmail(email: string) {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || "Ошибка при отправке письма");
  }

  return result;
}

export async function useResetPassword(password: string, token: string) {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newPassword: password, token }),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || "Ошибка при сбросе пароля");
  }

  return result;
}

export async function useSendResetSms(phone: string) {
  const response = await fetch(`${API_URL}/auth/verify-reset-sms`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({phone}),
  });

  const result = await response.json().catch(() => null);

  if(!response.ok) {
    throw new Error(result?.message || "Ошибка при отправке SMS");
  }

  return result;
}

export async function useVerifyWithSms(phone: string, code: string) {
  const response = await fetch(`${API_URL}/auth/verify-with-sms`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({phone, code}),   
  });

  const result = await response.json().catch(() => null);

  if(!response.ok) {
    throw new Error(result?.message || "Ошибка при сбросе пароля");
  }

    if (result?.token) {
    const cookieStore = await cookies(); 
    cookieStore.set({
      name: "token",
      value: result.token,
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24, 
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  return result.user;
}
