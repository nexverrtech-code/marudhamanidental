import { clinic } from "@/lib/clinic";

/** Shows only real testimonials supplied with patient consent. */
export function Testimonials() {
  const items = clinic.testimonials;
  if (!items.length) {
    return (
      <div className="card flex flex-col items-start gap-5 p-8 md:flex-row md:items-center md:justify-between md:p-10">
        <p className="max-w-xl text-lg leading-relaxed text-navy/70">
          We would rather you hear from our patients directly. Read genuine reviews on our Google Business Profile.
        </p>
        <a className="btn btn-ghost shrink-0" href={clinic.social.googleReviews || clinic.mapsUrl} target="_blank" rel="noopener noreferrer">
          Read Google reviews
        </a>
      </div>
    );
  }
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((t) => (
        <li key={t.name + t.text.slice(0, 12)} className="card flex flex-col p-8">
          <svg aria-hidden viewBox="0 0 24 24" className="size-7 text-champagne"><path fill="currentColor" d="M9 7H5a2 2 0 0 0-2 2v4h4v4l2-4V7Zm12 0h-4a2 2 0 0 0-2 2v4h4v4l2-4V7Z" /></svg>
          <blockquote className="mt-5 flex-1 leading-relaxed text-navy/80">{t.text}</blockquote>
          <p className="mt-6 text-sm font-semibold">{t.name}{t.treatment && <span className="font-normal text-navy/55"> · {t.treatment}</span>}</p>
          <p className="text-xs text-navy/45">{t.source}</p>
        </li>
      ))}
    </ul>
  );
}
