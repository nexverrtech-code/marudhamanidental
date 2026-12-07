"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDateLong, formatTime12 } from "@/lib/slots";
import { trackEvent } from "@/components/site/ConsentAnalytics";

type Success = { id: string; name: string; date: string; time: string; category: string };
const KEY = "df-booking-success";

/** Reads the result from sessionStorage so no personal data ever travels in the URL. */
export function BookingSuccess({ phone, phoneE164 }: { phone: string; phoneE164: string }) {
  const [data, setData] = useState<Success | null | undefined>(undefined);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      const parsed = raw ? (JSON.parse(raw) as Success) : null;
      setData(parsed);
      if (parsed?.id) trackEvent("appointment_request", { treatment_category: parsed.category });
    } catch {
      setData(null);
    }
  }, []);

  if (data === undefined) return <div className="card mx-auto h-96 max-w-2xl animate-pulse" />;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex size-14 items-center justify-center rounded-full bg-teal-soft">
        <svg viewBox="0 0 24 24" className="size-7 text-teal-ink" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <p className="eyebrow mt-8">Request received</p>
      <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.5rem)] font-light leading-[1.05]">
        Thank you{data?.name ? `, ${data.name.split(" ")[0]}` : ""}.
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-navy/70">
        Your appointment request has been sent. <strong className="font-semibold text-navy">It is not confirmed yet</strong> — our team will call or message you shortly to confirm availability.
      </p>

      {data && (
        <dl className="card mt-7 md:mt-10 divide-y divide-line">
          {[
            ["Reference number", data.id],
            ["Patient name", data.name],
            ["Requested date", formatDateLong(data.date)],
            ["Requested time", formatTime12(data.time)],
            ["Treatment", data.category],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-sm text-navy/55">{k}</dt>
              <dd className={`font-medium ${k === "Reference number" ? "font-display text-xl tracking-wide tabular" : ""}`}>{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-8 rounded-[var(--radius-card)] bg-ivory-deep p-6 text-sm leading-relaxed text-navy/70">
        <p className="font-semibold text-navy">What happens next</p>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          <li>Our receptionist checks the doctor&apos;s availability.</li>
          <li>We call or message you to confirm the time.</li>
          <li>If you gave an email address, you will also receive a confirmation email.</li>
        </ol>
        <p className="mt-4">Need to change something? Call <a href={`tel:${phoneE164}`} className="font-medium text-navy underline underline-offset-2">{phone}</a>{data ? ` and quote ${data.id}` : ""}.</p>
      </div>

      <div className="mt-7 md:mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Back to home</Link>
        <Link href="/patient-guide" className="btn btn-ghost">Prepare for your visit</Link>
      </div>
    </div>
  );
}
