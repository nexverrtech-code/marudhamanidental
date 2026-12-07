import Link from "next/link";
import { clinic } from "@/lib/clinic";
import { pageMeta, JsonLd, webPageJsonLd, faqJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";

const description = `How to prepare for your visit to ${clinic.name}: what to bring, what happens at your first appointment, payments and aftercare.`;
export const metadata = pageMeta({ title: "Patient guide", description, path: "/patient-guide" });

const sections = [
  { title: "Before your visit", items: ["Request an appointment online, by phone or on WhatsApp — we will call to confirm.", "Bring previous dental records, X-rays and prescriptions if you have them.", "Bring a list of medicines you take and tell us about allergies or health conditions.", "Arrive 10 minutes early for your first visit."] },
  { title: "At your first appointment", items: ["We discuss your concerns and medical history.", "The dentist examines your teeth and gums and advises X-rays only if needed.", "You receive a clear explanation of findings, options and costs.", "Treatment starts only after you agree to the plan."] },
  { title: "After treatment", items: ["Follow the aftercare advice your dentist gives you.", "Take medicines only as prescribed by your dentist.", "Call us if you have pain, swelling or bleeding that worries you.", "Keep your review appointments."] },
];

const faqs = [
  { q: "Is my online booking confirmed immediately?", a: "No. Your online request is reviewed by our team, who will call or message you to confirm a time." },
  { q: "What are the clinic hours?", a: `${clinic.hours.label}. ${clinic.hours.note}.` },
  { q: "Do you treat children?", a: "Yes. We see children and adults of all ages." },
  { q: "What should I do in a dental emergency?", a: `Call us on ${clinic.phone}. If you have severe swelling affecting breathing or swallowing, go to the nearest hospital emergency department.` },
];

export default function PatientGuidePage() {
  return (
    <>
      <JsonLd data={[webPageJsonLd("Patient guide", "/patient-guide", description), faqJsonLd(faqs)]} />
      <PageHero image="instruments" eyebrow="Patient guide" title="Everything you need for a smooth visit." crumbs={[{ name: "Patient guide", path: "/patient-guide" }]} />
      <section className="container-x grid gap-6 pb-12 md:pb-20 lg:grid-cols-3">
        {sections.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.08} className="card p-8">
            <span className="font-display text-sm text-champagne-ink tabular">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="mt-4 font-display text-2xl font-light">{s.title}</h2>
            <ul className="mt-5 space-y-3 text-navy/70">
              {s.items.map((it) => <li key={it} className="flex gap-3"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-teal" />{it}</li>)}
            </ul>
          </Reveal>
        ))}
      </section>
      <section className="container-x pb-14 md:pb-24">
        <h2 className="font-display text-3xl font-light">Common questions</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium">{f.q}<span aria-hidden className="text-xl text-champagne-ink transition-transform group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-navy/65">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-navy/60">Still have questions? <Link href="/contact" className="font-medium text-teal-ink underline-offset-4 hover:underline">Contact us</Link>.</p>
      </section>
      <CtaBand />
    </>
  );
}
