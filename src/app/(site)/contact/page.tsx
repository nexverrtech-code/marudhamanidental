import { clinic } from "@/lib/clinic";
import { pageMeta, JsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ContactBlock } from "@/components/sections/ContactBlock";
import { CtaBand } from "@/components/ui/CtaBand";

const description = `Contact ${clinic.name} in ${clinic.address.city}. Call ${clinic.phone}, WhatsApp or email ${clinic.email}. ${clinic.hours.label}.`;
export const metadata = pageMeta({ title: "Contact", description, path: "/contact" });

export default function ContactPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd("Contact", "/contact", description)} />
      <PageHero image="chair" eyebrow="Contact" title="We are here to help." intro="Call, message or visit — or request an appointment online." crumbs={[{ name: "Contact", path: "/contact" }]} />
      <section className="container-x pb-12"><ContactBlock /></section>
      <CtaBand />
    </>
  );
}
