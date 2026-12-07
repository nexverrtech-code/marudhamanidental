import Link from "next/link";
import { clinic, whatsappLink } from "@/lib/clinic";

export function CtaBand({ title = "Ready when you are.", text = "Request a convenient time online. Our team will call to confirm your appointment." }: { title?: string; text?: string }) {
  return (
    <section className="container-x py-10 md:py-28">
      <div className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-11 text-ivory md:px-16 md:py-20">
        <div aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full border border-champagne/25" />
        <div aria-hidden className="absolute -right-8 -top-8 size-48 rounded-full border border-champagne/20" />
        <div className="relative grid items-end gap-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="eyebrow eyebrow-light">Appointments</p>
            <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.08]">{title}</h2>
            <p className="mt-5 max-w-lg text-ivory/70">{text}</p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <Link href="/appointment" className="btn btn-light">Book an appointment</Link>
            <div className="flex gap-5 text-sm">
              <a href={`tel:${clinic.phoneE164}`} className="tabular text-ivory/80 hover:text-white">Call {clinic.phone}</a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-champagne hover:text-white">WhatsApp</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
