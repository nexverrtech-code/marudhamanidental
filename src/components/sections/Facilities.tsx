import { visibleFacilities } from "@/lib/content";

export function Facilities({ dark = false }: { dark?: boolean }) {
  const items = visibleFacilities();
  if (!items.length) return null;
  return (
    <ol className={`grid gap-px overflow-hidden rounded-[var(--radius-card)] grid-cols-2 lg:grid-cols-3 ${dark ? "bg-white/10" : "bg-line"}`}>
      {items.map((f, i) => (
        <li key={f.title} className={`relative p-4 sm:p-6 md:p-8 ${dark ? "bg-navy" : "bg-white"}`}>
          <span className={`font-display text-sm tabular ${dark ? "text-champagne" : "text-champagne-ink"}`}>{String(i + 1).padStart(2, "0")}</span>
          <h3 className={`mt-2 font-display text-base leading-snug sm:text-lg md:mt-6 md:text-xl ${dark ? "text-ivory" : "text-navy"}`}>{f.title}</h3>
          <p className={`mt-1.5 text-xs leading-relaxed sm:text-sm md:mt-3 ${dark ? "text-ivory/65" : "text-navy/65"}`}>{f.text}</p>
          {f.draft && <span className="absolute right-4 top-4 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">Draft · confirm</span>}
        </li>
      ))}
    </ol>
  );
}
