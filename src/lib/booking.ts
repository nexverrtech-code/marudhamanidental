import { clinic } from "./clinic";

/**
 * Frontend-only booking. Requests go straight from the browser to the clinic's
 * Google Apps Script Web App, which writes the Google Sheet and sends the emails.
 * No secrets live in the website: the endpoint URL is public by design.
 */
const endpoint = clinic.integrations.appointmentEndpoint;
const demo = !endpoint && process.env.NODE_ENV === "development";

export type BookingPayload = {
  name: string; mobile: string; email: string; age: string; message: string; website: string;
  category: string; doctor: string; date: string; time: string; consent: boolean;
};

export type BookingResult =
  | { ok: true; id: string; name: string; date: string; time: string; category: string; doctor?: string }
  | { ok: false; error?: string; conflict?: boolean; fieldErrors?: Record<string, string> };

/** Times already held for the date (only the times — no personal data travels). */
export async function fetchUnavailable(date: string, doctor: string, signal?: AbortSignal): Promise<string[]> {
  if (!endpoint) return [];
  const url = `${endpoint}?action=slots&date=${encodeURIComponent(date)}&doctor=${encodeURIComponent(doctor)}`;
  const res = await fetch(url, { signal, cache: "no-store" });
  const data = (await res.json()) as { ok: boolean; unavailable?: string[] };
  return data.ok ? data.unavailable ?? [] : [];
}

export async function submitAppointment(payload: BookingPayload): Promise<BookingResult> {
  if (demo) {
    console.warn("[booking] NEXT_PUBLIC_APPOINTMENT_ENDPOINT is not set — demo mode, nothing was sent.");
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, id: "DF-DEMO-0000", name: payload.name, date: payload.date, time: payload.time, category: payload.category };
  }
  if (!endpoint) {
    return { ok: false, error: `Online booking is not available right now. Please call ${clinic.phone} or message us on WhatsApp.` };
  }
  // text/plain keeps this a "simple" CORS request, which Apps Script accepts without a preflight.
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
  });
  return (await res.json()) as BookingResult;
}
