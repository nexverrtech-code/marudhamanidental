import { Suspense } from "react";
import { clinic } from "@/lib/clinic";
import { bookingCategories } from "@/lib/treatments";
import { pageMeta, JsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { BookingForm } from "@/components/booking/BookingForm";

const description = `Request an appointment at ${clinic.name}, ${clinic.address.city}. Choose a treatment, doctor, date and time — our team will call to confirm.`;
export const metadata = pageMeta({ title: "Book an appointment", description, path: "/appointment" });

export default function AppointmentPage() {
  const doctors = clinic.doctors.map((d) => ({ id: d.id, name: d.name, detail: `${d.qualification} · ${d.specialization}` }));
  return (
    <>
      <JsonLd data={webPageJsonLd("Book an appointment", "/appointment", description)} />
      <PageHero image="chairBlue"
        eyebrow="Appointments"
        title="Request your appointment."
        intro="Choose a convenient time. This is a request — our team will call or message you to confirm availability."
        crumbs={[{ name: "Book an appointment", path: "/appointment" }]}
      />
      <section className="container-x grid gap-10 pb-16 md:pb-28 lg:grid-cols-[1fr_20rem]">
        <Suspense fallback={<div className="card h-[600px] animate-pulse" />}>
          <BookingForm categories={bookingCategories} doctors={doctors} clinicPhone={clinic.phone} />
        </Suspense>
        <aside className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6">
            <p className="eyebrow">Prefer to talk?</p>
            <a href={`tel:${clinic.phoneE164}`} className="mt-3 block font-display text-2xl tabular">{clinic.phone}</a>
            <p className="mt-2 text-sm text-navy/60">{clinic.hours.label}<br />{clinic.hours.note}</p>
          </div>
          <div className="card p-6 text-sm leading-relaxed text-navy/65">
            <p className="eyebrow mb-3">Good to know</p>
            For a dental emergency, please call the clinic directly. If you have swelling that affects breathing or swallowing, go to the nearest hospital.
          </div>
        </aside>
      </section>
    </>
  );
}
