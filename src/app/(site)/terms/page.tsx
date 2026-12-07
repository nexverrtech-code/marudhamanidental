import { clinic } from "@/lib/clinic";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";

export const metadata = pageMeta({ title: "Terms & conditions", description: `Terms for using the ${clinic.name} website and online appointment requests.`, path: "/terms" });

export default function TermsPage() {
  return (
    <>
      <PageHero image="scan" eyebrow="Legal" title="Terms & conditions" intro="Last updated: 7 December 2026. To be reviewed by the clinic before launch." crumbs={[{ name: "Terms & conditions", path: "/terms" }]} />
      <article className="container-x prose-clinic max-w-3xl pb-14 md:pb-24">
        <h2>General information only</h2>
        <p>Content on this website is general information and is not a diagnosis or a substitute for an examination by a dentist.</p>
        <h2>Appointment requests</h2>
        <p>Submitting a request online does not confirm an appointment. The clinic will contact you to confirm availability. We may need to reschedule appointments; we will tell you as early as possible.</p>
        <h2>Accurate details</h2>
        <p>Please give accurate contact details so we can reach you. Requests with false or abusive information may be declined.</p>
        <h2>Emergencies</h2>
        <p>Do not use this website for emergencies. Call the clinic on {clinic.phone}, or go to the nearest hospital emergency department.</p>
        <h2>Fees</h2>
        <p>Treatment costs are explained at the clinic before treatment begins.</p>
        <h2>Contact</h2>
        <p>Questions about these terms: <a href={`mailto:${clinic.email}`}>{clinic.email}</a>.</p>
      </article>
    </>
  );
}
