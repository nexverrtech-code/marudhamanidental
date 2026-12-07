"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { addDays, checkBookableDate, formatTime12, nowInClinic, openSlotsFor } from "@/lib/slots";
import { fetchUnavailable, submitAppointment } from "@/lib/booking";
import { trackEvent } from "@/components/site/ConsentAnalytics";

type Doctor = { id: string; name: string; detail: string };
type Field = "name" | "mobile" | "email" | "category" | "doctor" | "date" | "time" | "message" | "consent";
type Errors = Partial<Record<Field | "form", string>>;

export const SUCCESS_KEY = "df-booking-success";

/** One short form: name, mobile, treatment, date & time — everything else optional. */
export function BookingForm({ categories, doctors, clinicPhone }: { categories: string[]; doctors: Doctor[]; clinicPhone: string }) {
  const router = useRouter();
  const search = useSearchParams();
  const uid = useId();
  const initialCategory = search.get("treatment");

  const [v, setV] = useState({
    name: "", mobile: "", email: "", message: "", website: "",
    category: initialCategory && categories.includes(initialCategory) ? initialCategory : "",
    doctor: "any", date: "", time: "",
  });
  const [consent, setConsent] = useState(false);
  const [times, setTimes] = useState<{ time: string; available: boolean }[]>([]);
  const [timesState, setTimesState] = useState<"idle" | "loading" | "closed">("idle");
  const [closedReason, setClosedReason] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [started, setStarted] = useState(false);

  const today = useMemo(() => nowInClinic().date, []);
  const maxDate = useMemo(() => addDays(today, 60), [today]);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setV((s) => ({ ...s, [k]: value }));
    if (errors[k as Field]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  // Times for the chosen date: built from clinic hours, minus slots already held in the sheet.
  useEffect(() => {
    if (!v.date) return;
    const check = checkBookableDate(v.date);
    if (!check.ok) { setTimesState("closed"); setClosedReason(check.reason); setTimes([]); return; }
    const open = openSlotsFor(v.date);
    const ctrl = new AbortController();
    setTimesState("loading");
    fetchUnavailable(v.date, v.doctor, ctrl.signal)
      .catch((e) => { if (e.name === "AbortError") throw e; return [] as string[]; })
      .then((taken) => {
        const list = open.map((t) => ({ time: t, available: !taken.includes(t) }));
        setTimes(list);
        setTimesState("idle");
        setV((s) => (list.some((x) => x.time === s.time && x.available) ? s : { ...s, time: "" }));
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [v.date, v.doctor, reloadKey]);

  function validate(): Errors {
    const e: Errors = {};
    if (v.name.trim().length < 2) e.name = "Please enter the patient's name.";
    if (!/^(\+?91[\s-]?)?0?[6-9]\d{4}[\s-]?\d{5}$/.test(v.mobile.trim())) e.mobile = "Enter a valid 10-digit mobile number.";
    if (!v.category) e.category = "Choose a treatment.";
    if (!v.date) e.date = "Choose a date.";
    else if (timesState === "closed") e.date = closedReason;
    if (!v.time) e.time = "Choose a time.";
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = "Enter a valid email address.";
    if (!consent) e.consent = "Please tick to continue.";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) { document.getElementById(`${uid}-${first}`)?.focus(); return; }
    setSubmitting(true);
    trackEvent("appointment_submit", { treatment_category: v.category });
    try {
      const data = await submitAppointment({ ...v, age: "", consent });
      if (!data.ok) {
        setErrors({ ...(data.fieldErrors ?? {}), form: data.error ?? "Something went wrong. Please try again or call us." });
        if (data.conflict) { setV((s) => ({ ...s, time: "" })); setReloadKey((k) => k + 1); }
        trackEvent("appointment_error", { reason: data.conflict ? "conflict" : "rejected" });
        return;
      }
      try { sessionStorage.setItem(SUCCESS_KEY, JSON.stringify(data)); } catch {}
      router.push("/appointment/success");
    } catch {
      setErrors({ form: `We could not send your request. Please check your connection, or call ${clinicPhone}.` });
      trackEvent("appointment_error", { reason: "network" });
    } finally {
      setSubmitting(false);
    }
  }

  const a = (k: Field) => ({ id: `${uid}-${k}`, "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined });
  const row = (k: Field, label: string, control: ReactNode, opts: { optional?: boolean; wide?: boolean } = {}) => (
    <div className={opts.wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={`${uid}-${k}`} className="field-label">
        {label} {opts.optional ? <span className="font-normal text-navy/45">(optional)</span> : <span className="text-[#B4533C]">*</span>}
      </label>
      {control}
      {errors[k] && <p id={`${uid}-${k}-err`} role="alert" className="mt-1.5 text-sm text-[#B4533C]">{errors[k]}</p>}
    </div>
  );

  const availableCount = times.filter((t) => t.available).length;
  const timePlaceholder = !v.date ? "Choose a date first" : timesState === "loading" ? "Checking availability…" : timesState === "closed" ? "Clinic closed" : availableCount === 0 ? "No times left — pick another day" : "Select a time…";

  return (
    <form
      onSubmit={onSubmit}
      onFocusCapture={() => { if (!started) { setStarted(true); trackEvent("appointment_form_start"); } }}
      noValidate
      className="card p-6 sm:p-8 md:p-10"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {row("name", "Patient name", <input {...a("name")} className="field" autoComplete="name" value={v.name} onChange={set("name")} maxLength={80} />)}
        {row("mobile", "Mobile number", <input {...a("mobile")} className="field tabular" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" value={v.mobile} onChange={set("mobile")} />)}

        {row("category", "Treatment", (
          <select {...a("category")} className="field" value={v.category} onChange={set("category")}>
            <option value="">Select a treatment…</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        ), { wide: true })}

        {row("date", "Preferred date", <input {...a("date")} type="date" className="field tabular" min={today} max={maxDate} value={v.date} onChange={set("date")} />)}
        {row("time", "Preferred time", (
          <select {...a("time")} className="field tabular disabled:bg-ivory disabled:text-navy/45" value={v.time} onChange={set("time")} disabled={!v.date || timesState !== "idle" || availableCount === 0}>
            <option value="">{timePlaceholder}</option>
            {times.map((t) => (
              <option key={t.time} value={t.time} disabled={!t.available}>{formatTime12(t.time)}{t.available ? "" : " — booked"}</option>
            ))}
          </select>
        ))}
        {timesState === "closed" && v.date && !errors.date && <p className="-mt-2 text-sm text-[#B4533C] sm:col-span-2">{closedReason}</p>}

        {row("doctor", "Doctor", (
          <select {...a("doctor")} className="field" value={v.doctor} onChange={set("doctor")}>
            <option value="any">No preference</option>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        ), { optional: true })}
        {row("email", "Email", <input {...a("email")} className="field" type="email" autoComplete="email" placeholder="For a confirmation email" value={v.email} onChange={set("email")} />, { optional: true })}

        {row("message", "Message", (
          <textarea {...a("message")} className="field min-h-24 resize-y" value={v.message} onChange={set("message")} maxLength={500} placeholder="Anything we should know? Please don't share detailed medical information here." />
        ), { optional: true, wide: true })}

        {/* Honeypot — hidden from people, visible to bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={set("website")} /></label>
        </div>
      </div>

      <div className="mt-7 border-t border-line pt-6">
        <label htmlFor={`${uid}-consent`} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-navy/75">
          <input {...a("consent")} type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors((er) => ({ ...er, consent: undefined })); }} className="mt-0.5 size-4 shrink-0 accent-[#183448]" />
          <span>I agree the clinic may contact me about this request (<Link href="/privacy-policy" target="_blank" className="underline underline-offset-2">privacy policy</Link>).</span>
        </label>
        {errors.consent && <p id={`${uid}-consent-err`} role="alert" className="mt-1.5 text-sm text-[#B4533C]">{errors.consent}</p>}
        {errors.form && <p role="alert" className="mt-5 rounded-xl bg-[#FBEDEA] px-4 py-3 text-sm text-[#8C3A27]">{errors.form}</p>}
        <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-navy/55">We&apos;ll call you to confirm. This is a request, not a confirmed appointment yet.</p>
          <button type="submit" disabled={submitting} className="btn btn-primary shrink-0 disabled:opacity-60 max-sm:w-full">
            {submitting ? "Sending…" : "Request appointment"}
          </button>
        </div>
      </div>
    </form>
  );
}
