import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { DiaSemana } from "@/types/nutrition";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TZ = "Europe/Madrid";

export function todayMadrid(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: TZ });
}

const WEEKDAY_TO_DIA: Record<string, DiaSemana> = {
  Monday: "lunes",
  Tuesday: "martes",
  Wednesday: "miercoles",
  Thursday: "jueves",
  Friday: "viernes",
  Saturday: "sabado",
  Sunday: "domingo",
};

export function diaSemanaMadrid(): DiaSemana {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    weekday: "long",
  }).format(new Date());
  return WEEKDAY_TO_DIA[weekday] ?? "lunes";
}
