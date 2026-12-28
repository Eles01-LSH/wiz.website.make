const WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"] as const;
const WEEKDAY_EN = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
] as const;

/** "2026-12-05" -> "2026. 12. 05." */
export function formatEventDateLabel(eventDate: string): string {
  const [y, m, d] = eventDate.split("-");
  if (!y || !m || !d) return eventDate;
  return `${y}. ${m}. ${d}.`;
}

export function getWeekdayLabels(eventDate: string): { ko: string; en: string } {
  if (!eventDate) return { ko: "", en: "" };
  const date = new Date(`${eventDate}T00:00:00+09:00`);
  const idx = date.getDay();
  if (Number.isNaN(idx)) return { ko: "", en: "" };
  return { ko: `${WEEKDAY_KO[idx]}요일`, en: WEEKDAY_EN[idx] };
}
