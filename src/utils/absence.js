import { dateRu } from "./format";

const day = (value) => new Date(`${value}T00:00:00`);

export const absencesOf = (requests = []) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return requests
    .filter((r) => ["VACATION", "SICK_LEAVE"].includes(r.type) &&
      ["APPROVED", "COMPLETED"].includes(r.status) && r.startDate && r.endDate)
    .map((r) => ({
      ...r,
      days: Math.round((day(r.endDate) - day(r.startDate)) / 86400000) + 1,
      phase: day(r.endDate) < today ? "past" : day(r.startDate) > today ? "future" : "now",
    }))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
};

export const absenceText = (r) =>
  `${r.type === "VACATION" ? "Отпуск" : "Больничный"}: ${dateRu(r.startDate)} — ${dateRu(r.endDate)} (дней: ${r.days})`;
