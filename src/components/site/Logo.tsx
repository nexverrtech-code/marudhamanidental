import { clinic } from "@/lib/clinic";

/** Wordmark used until the clinic supplies its own logo file (drop it in /public/clinic/logo.svg). */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill={light ? "#F7F5F0" : "#183448"} />
        <path
          d="M13.5 13.2c2.2-1.6 4.4-1 6.5 0 2.1-1 4.3-1.6 6.5 0 2.3 1.8 2 5.4.9 8.3-.7 1.9-1.1 4.4-1.6 6.7-.3 1.4-1.9 1.5-2.3.1l-1.6-5.1c-.4-1.3-2.3-1.3-2.7 0l-1.6 5.1c-.4 1.4-2 1.3-2.3-.1-.5-2.3-.9-4.8-1.6-6.7-1.1-2.9-1.4-6.5.8-8.3Z"
          fill="none"
          stroke={light ? "#183448" : "#C8AE86"}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span className="leading-tight">
        <span className={`block font-display text-[0.95rem] font-semibold tracking-tight ${light ? "text-ivory" : "text-navy"}`}>
          {clinic.shortName}
        </span>
        <span className={`block text-[0.62rem] font-medium uppercase tracking-[0.24em] ${light ? "text-champagne" : "text-teal-ink"}`}>
          Dental Clinic · {clinic.address.city}
        </span>
      </span>
    </span>
  );
}
