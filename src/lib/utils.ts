import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function ratingToStars(rating: number): string {
  return "★".repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? "½" : "");
}

export const READ_STATUS_LABEL: Record<string, string> = {
  WANT_TO_READ: "읽을 예정",
  READING: "읽는 중",
  FINISHED: "완독",
  STOPPED: "중단",
  RE_READ: "재독 예정",
};

export const READ_STATUS_COLOR: Record<string, string> = {
  WANT_TO_READ: "bg-slate-100 text-slate-700",
  READING: "bg-blue-100 text-blue-700",
  FINISHED: "bg-green-100 text-green-700",
  STOPPED: "bg-red-100 text-red-700",
  RE_READ: "bg-purple-100 text-purple-700",
};
