import { clinic } from "@/lib/clinic";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";

export const metadata = pageMeta({ title: "Privacy policy", description: `How ${clinic.name} collects, uses and protects your personal data.`, path: "/privacy-policy" });

export default function PrivacyPage() {
  return (
    <>
      <PageHero image="xray" eyebrow="Legal" title="Privacy policy" intro="Last updated: 7 December 2026. This policy should be reviewed by the clinic's legal adviser before launch." crumbs={[{ name: "Privacy policy", path: "/privacy-policy" }]} />
      <article className="container-x prose-clinic max-w-3xl pb-14 md:pb-24">
        <p>{clinic.name} (&ldquo;we&rdquo;) respects your privacy. This policy explains what personal data we collect through this website and how we use it, in line with India&apos;s Digital Personal Data Protection Act, 2023 and other applicable laws.</p>
        <h2>What we collect</h2>
        <ul>
          <li>Appointment requests: your name, mobile number, preferred date and time, treatment category, preferred doctor and, if you choose to give them, your email, age and a short message.</li>
          <li>Technical data: basic logs (IP address, browser) used to keep the site secure and prevent spam.</li>
          <li>Analytics: only if you accept analytics cookies, anonymised usage data through Google Analytics.</li>
        </ul>
        <p>We do not ask for detailed medical information through this website. Please share health details with your dentist at the clinic.</p>
        <h2>Why we use it</h2>
        <ul>
          <li>To respond to and manage your appointment request, including confirmation, rescheduling and cancellation messages.</li>
          <li>To keep the website secure and working well.</li>
        </ul>
        <h2>Who can see it</h2>
        <p>Only authorised clinic staff. We use trusted service providers to run this service — website hosting and Google Workspace (Google Sheets for appointment records and Gmail for appointment emails) — under appropriate access controls. We never sell your data.</p>
        <h2>How long we keep it</h2>
        <p>Appointment request records are kept for as long as needed to provide care and meet legal and record-keeping obligations, then deleted or anonymised.</p>
        <h2>Your rights</h2>
        <p>You can ask to access, correct or delete your personal data, or withdraw consent, by emailing <a href={`mailto:${clinic.email}`}>{clinic.email}</a> or calling {clinic.phone}.</p>
        <h2>Contact</h2>
        <p>{clinic.name}, {clinic.address.city}, {clinic.address.state}. Email: {clinic.email}.</p>
      </article>
    </>
  );
}
