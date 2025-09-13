"use server";

const API_URL = process.env.NEXT_PUBLIC_API_URL as string;

export async function getQuests(category?: string) {
  let url = `${API_URL}/quests`;

  if (category && category !== "все квесты") {
    url += `?category=${encodeURIComponent(category)}`;
  }

  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Ошибка при загрузке квестов");
  }

  return data;
}

export async function getQuestById(id: string) {
  const response = await fetch(`${API_URL}/quests/${id}`, { cache: "no-store" });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Ошибка при загрузке квеста");
  }

  return data;
}
