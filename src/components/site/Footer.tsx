import Link from "next/link";
import { clinic, fullAddress, whatsappLink } from "@/lib/clinic";
import { treatments } from "@/lib/treatments";
import { Logo } from "./Logo";

export function Footer() {
  const socials = [
    ["Instagram", clinic.social.instagram],
    ["Facebook", clinic.social.facebook],
    ["YouTube", clinic.social.youtube],
    ["Google reviews", clinic.social.googleReviews],
  ].filter(([, href]) => href);

  return (
    <footer className="bg-navy-deep text-ivory/80">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-8 py-12 md:gap-12 md:py-20 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="col-span-2 md:col-span-1">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/60 md:mt-6">
            Thoughtful, modern dental care for families in {clinic.address.city} — from routine check-ups to implants and oral surgery.
          </p>
          <Link href="/appointment" className="btn btn-light mt-5 md:mt-8">Book an appointment</Link>
        </div>

        <nav aria-label="Treatments">
          <h2 className="eyebrow eyebrow-light">Treatments</h2>
          <ul className="mt-4 space-y-2 text-sm md:mt-5 md:space-y-2.5">
            {treatments.slice(0, 8).map((t) => (
              <li key={t.slug}><Link className="hover:text-white" href={`/treatments/${t.slug}`}>{t.name}</Link></li>
            ))}
            <li><Link className="text-champagne hover:text-white" href="/treatments">All treatments →</Link></li>
          </ul>
        </nav>

        <nav aria-label="Clinic">
          <h2 className="eyebrow eyebrow-light">Clinic</h2>
          <ul className="mt-4 space-y-2 text-sm md:mt-5 md:space-y-2.5">
            {[
              ["/about", "About the clinic"],
              ["/doctors", "Our doctors"],
              ["/technology", "Technology & facilities"],
              ["/gallery", "Gallery"],
              ["/patient-guide", "Patient guide"],
              ["/testimonials", "Testimonials"],
              [`/dentist-in-${clinic.address.city.toLowerCase()}`, `Dentist in ${clinic.address.city}`],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <li key={href}><Link className="hover:text-white" href={href}>{label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="col-span-2 md:col-span-1">
          <h2 className="eyebrow eyebrow-light">Visit us</h2>
          <address className="mt-5 space-y-3 text-sm not-italic">
            <p>{fullAddress()}</p>
            <p>
              <a className="tabular hover:text-white" href={`tel:${clinic.phoneE164}`}>{clinic.phone}</a>
              <br />
              <a className="hover:text-white" href={`mailto:${clinic.email}`}>{clinic.email}</a>
            </p>
            <p>{clinic.hours.label}<br /><span className="text-ivory/55">{clinic.hours.note}</span></p>
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <a className="text-champagne hover:text-white" href={clinic.mapsUrl} target="_blank" rel="noopener noreferrer">Directions</a>
              <a className="text-champagne hover:text-white" href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              {socials.map(([label, href]) => (
                <a key={label} className="text-champagne hover:text-white" href={href} target="_blank" rel="noopener noreferrer">{label}</a>
              ))}
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-ivory/50 md:flex-row md:items-center md:justify-between">
          <p>© {clinic.name}. All rights reserved.</p>
          <p className="flex gap-5">
            <Link className="hover:text-white" href="/privacy-policy">Privacy policy</Link>
            <Link className="hover:text-white" href="/terms">Terms & conditions</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
