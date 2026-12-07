import Link from "next/link";
import { clinic } from "@/lib/clinic";
import { pageMeta, JsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";
import { DoctorCard } from "@/components/sections/DoctorCard";
import { Facilities } from "@/components/sections/Facilities";

const description = `The story, mission and care philosophy of ${clinic.name}, a family and surgical dental clinic in ${clinic.address.city}.`;
export const metadata = pageMeta({ title: "About the clinic", description, path: "/about" });

const philosophy = [
  { title: "Listen first", text: "Every visit starts with your concerns, not a sales pitch." },
  { title: "Explain clearly", text: "You see what we see, and understand every option before deciding." },
  { title: "Treat conservatively", text: "We save natural teeth wherever it is sensible to do so." },
  { title: "Follow through", text: "Reviews and reminders so results last." },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd("About the clinic", "/about", description)} />
      <PageHero image="consultation"
        eyebrow="About the clinic"
        title={<>A clinic built on <span className="text-teal-ink">trust, skill</span> and time well spent.</>}
        intro={`${clinic.name} brings everyday family dentistry and specialist oral surgery together in ${clinic.address.city}.`}
        crumbs={[{ name: "About", path: "/about" }]}
      />

      <section className="container-x grid gap-8 md:gap-14 pb-14 md:pb-24 lg:grid-cols-2 lg:items-center">
        <Reveal><PhotoSlot stock="clinicRoom" alt={`${clinic.name} reception`} label="Clinic reception" className="aspect-[5/4]" priority /></Reveal>
        <Reveal delay={0.1}>
          <SectionHeading eyebrow="Our story" title="Twenty-six years of caring for smiles." />
          <div className="prose-clinic mt-6">
            <p>Dr. C. Marudhamani has practised dentistry and oral surgery for 26 years. The clinic grew from a simple idea: patients deserve the same careful attention for a routine filling as for complex surgery.</p>
            <p>Today, Dr. Marudhamani and Dr. M. Sri Arun Karthik care for patients of every age — from a child&apos;s first check-up to implants and maxillofacial procedures.</p>
          </div>
        </Reveal>
      </section>

      <section className="bg-white py-14 md:py-24">
        <div className="container-x grid gap-12 md:grid-cols-2">
          <Reveal className="card bg-ivory p-10">
            <p className="eyebrow">Mission</p>
            <p className="mt-4 font-display text-2xl font-light leading-snug">To provide honest, skilled and comfortable dental care that helps every patient keep a healthy smile for life.</p>
          </Reveal>
          <Reveal delay={0.1} className="card bg-ivory p-10">
            <p className="eyebrow">Vision</p>
            <p className="mt-4 font-display text-2xl font-light leading-snug">To be the dental clinic families in {clinic.address.city} trust first — for every age and every need.</p>
          </Reveal>
        </div>
      </section>

      <section className="container-x py-14 md:py-24">
        <SectionHeading eyebrow="Care philosophy" title="How we look after you." />
        <ol className="mt-8 md:mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {philosophy.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.06}>
              <li className="border-t border-navy/20 pt-6">
                <span className="font-display text-sm text-champagne-ink tabular">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 font-display text-xl">{p.title}</h3>
                <p className="mt-2 text-navy/60">{p.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="bg-navy py-14 md:py-24 text-ivory">
        <div className="container-x">
          <SectionHeading light eyebrow="Infrastructure" title="Facilities designed for safe, precise care." />
          <div className="mt-8 md:mt-12"><Facilities dark /></div>
          <Link href="/technology" className="btn btn-light mt-7 md:mt-10">Technology & facilities</Link>
        </div>
      </section>

      <section className="container-x py-14 md:py-24">
        <SectionHeading eyebrow="Doctors" title="The people behind your care." />
        <div className="mt-8 md:mt-14 grid gap-20 lg:grid-cols-2 lg:gap-14">
          {clinic.doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
