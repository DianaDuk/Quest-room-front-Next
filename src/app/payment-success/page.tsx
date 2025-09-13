"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function PaymentSuccess() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/profile"); 
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h1 style={{ fontSize: 28, color: "green" }}>✅ Оплата прошла успешно!</h1>
      <p>Спасибо за ваш заказ 🎉</p>
      <p>Через пару секунд вы будете перенаправлены в профиль...</p>
    </div>
  );
}

