import { clinic } from "@/lib/clinic";
import { pageMeta, JsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CtaBand } from "@/components/ui/CtaBand";
import { Facilities } from "@/components/sections/Facilities";

const description = `Technology, sterilisation and facilities at ${clinic.name}, ${clinic.address.city}.`;
export const metadata = pageMeta({ title: "Technology & facilities", description, path: "/technology" });

export default function TechnologyPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd("Technology & facilities", "/technology", description)} />
      <PageHero image="scan" eyebrow="Technology & facilities" title="Modern tools in experienced hands." intro="Technology matters when it makes diagnosis clearer and treatment more comfortable. Here is what supports your care." crumbs={[{ name: "Technology", path: "/technology" }]} />
      <section className="container-x pb-14 md:pb-24"><Facilities /></section>
      <section className="bg-white py-14 md:py-24">
        <div className="container-x grid gap-8 md:gap-14 lg:grid-cols-2 lg:items-center">
          <PhotoSlot stock="treatmentRoom" alt={`Treatment room at ${clinic.name}`} label="Treatment room" className="aspect-[5/4]" />
          <div>
            <SectionHeading eyebrow="Safety first" title="Clean, calm and carefully run." />
            <div className="prose-clinic mt-6">
              <p>Your safety comes before everything else. Our team follows careful infection-control routines and prepares each room fresh for every patient.</p>
              <p>If you have questions about how we keep you safe, ask us at your visit — we are always happy to show you.</p>
            </div>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
