"use server";

import { Orders } from "@/types/orders";
import { cookies } from "next/headers";
const API_URL = process.env.NEXT_PUBLIC_API_URL as string;


export async function createOrder(data: {
  questId: number;
  participants: number;
  bookingDate: Date;
  name: string;
  phone: string;
}) {
      const cookieStore = await cookies();
      const token = cookieStore.get("token")?.value;

      if (!token) throw new Error("Пользователь не авторизован");

    const res = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
        ...data,
        bookingDate: data.bookingDate.toISOString(),
  }),
        credentials: "include",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error("Ошибка при бронировании" + text);
  }

  return res.json() as Promise<{order: Orders; sessionId: string}>;
}

export async function getBookedSlots(questId: number, date: string, token?: string) {
   const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;


  const res = await fetch(
    `${API_URL}/orders/booked?questId=${questId}&date=${date}`,
    {
         credentials: "include",
    }
  );

  if (!res.ok) {
  const text = await res.text();
  throw new Error("Ошибка загрузки занятых слотов" + text);
  }

  return res.json();
}

export async function cancelOrder(orderId: number) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) throw new Error("Пользователь не авторизован");

  const res = await fetch(`${API_URL}/orders/${orderId}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${token}`
    },
    credentials: "include",
  });

  if(!res.ok) {
    const text = await res.text();
    throw new Error("Ошибка при отмене заказа:" + text);
  }

  return res.json();
}

// export async function payOrder(orderId: number, amount: number) {

//     const cookieStore = await cookies();
//     const token = cookieStore.get("token")?.value;

//   const res = await fetch(`${API_URL}/payment/create-checkout-session`, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`
//     },
//     body: JSON.stringify({ orderId, amount }),
//   });
//   if (!res.ok) throw new Error("Ошибка при создании платежа");

//   return res.json();
// }