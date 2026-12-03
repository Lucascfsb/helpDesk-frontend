// src/utils/availability.ts
export const MORNING_HOURS = [
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
] as const;

export const AFTERNOON_HOURS = [
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
] as const;

export const NIGHT_HOURS = [
  "19:00",
  "20:00",
  "21:00",
  "22:00",
  "23:00",
] as const;

export const ALL_WORK_HOURS = [
  ...MORNING_HOURS,
  ...AFTERNOON_HOURS,
  ...NIGHT_HOURS,
] as const;

export function sortHours(hours: string[]): string[] {
  const unique = Array.from(new Set(hours));
  return unique.sort((a, b) => a.localeCompare(b));
}
