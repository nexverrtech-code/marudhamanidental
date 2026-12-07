import { clinic } from "./clinic";

/** All clinic times are India Standard Time. */
export const TZ = "Asia/Kolkata";

const pad = (n: number) => String(n).padStart(2, "0");
const toMin = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const fromMin = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

/** Current date (YYYY-MM-DD) and minutes-since-midnight in IST. */
export function nowInClinic(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: (Number(parts.hour) % 24) * 60 + Number(parts.minute) };
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const isValidDateString = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00:00Z`).getTime()) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

/** Closed on the configured Sundays of the month (default: 2nd and 4th). */
export function isClosedDay(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  if (d.getUTCDay() !== 0) return false;
  const nth = Math.ceil(d.getUTCDate() / 7);
  return (clinic.hours.closedSundays as readonly number[]).includes(nth);
}

/** Every bookable start time for a day (the last slot ends at closing time). */
export function daySlots() {
  const out: string[] = [];
  const step = clinic.booking.slotMinutes;
  for (let m = toMin(clinic.hours.open); m + step <= toMin(clinic.hours.close); m += step) out.push(fromMin(m));
  return out;
}

export type DateCheck = { ok: true } | { ok: false; reason: string };

export function checkBookableDate(date: string, now = new Date()): DateCheck {
  if (!isValidDateString(date)) return { ok: false, reason: "Choose a valid date." };
  const today = nowInClinic(now).date;
  if (date < today) return { ok: false, reason: "That date has passed." };
  if (date > addDays(today, clinic.booking.maxDaysAhead)) return { ok: false, reason: `Appointments can be requested up to ${clinic.booking.maxDaysAhead} days ahead.` };
  if (isClosedDay(date)) return { ok: false, reason: "The clinic is closed on this day (2nd and 4th Sundays)." };
  return { ok: true };
}

/** Slots still in the future (with minimum notice) for the given date. */
export function openSlotsFor(date: string, now = new Date()) {
  if (!checkBookableDate(date, now).ok) return [];
  const { date: today, minutes } = nowInClinic(now);
  return daySlots().filter((s) => date !== today || toMin(s) >= minutes + clinic.booking.minNoticeMinutes);
}

export function formatTime12(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${pad(m)} ${suffix}`;
}

export function formatDateLong(date: string) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

/** Timestamp formatted for the sheet / emails, in IST. */
export function formatTimestamp(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(date)
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
