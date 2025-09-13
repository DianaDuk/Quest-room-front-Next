"use server";

import { cookies } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL as string;

export async function fetchUserData() {

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value

  const res = await fetch(`${API_URL}/auth/profile`, {
    method: "GET",
     headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
    credentials: "include", 
  });

  if (!res.ok) {
    throw new Error("Не удалось загрузить данные пользователя");
  }

  return res.json();

}

export async function updateUserData(data: { name: string; surname?: string }) {

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

  const res = await fetch(`${API_URL}/auth/profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json",  "Authorization": `Bearer ${token}`, },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Не удалось обновить данные пользователя");
  }

  return res.json();
}

export async function fetchUserOrders() {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    const res = await fetch(`${API_URL}/orders/me`, {
      method: 'GET',
      headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`,},
      credentials: "include",
    });

    if(!res.ok) {
      throw new Error("Ошибка при загрузке заказов")
    }

    return res.json();
}