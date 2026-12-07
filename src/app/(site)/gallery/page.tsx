import { clinic } from "@/lib/clinic";
import { pageMeta, JsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { CtaBand } from "@/components/ui/CtaBand";
import { Gallery } from "@/components/sections/Gallery";

const description = `Photos of ${clinic.name} in ${clinic.address.city}: reception, treatment rooms and facilities.`;
export const metadata = pageMeta({ title: "Gallery", description, path: "/gallery" });

export default function GalleryPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd("Gallery", "/gallery", description)} />
      <PageHero image="smileClose" eyebrow="Gallery" title="Step inside the clinic." intro="A calm, welcoming space designed for comfortable care." crumbs={[{ name: "Gallery", path: "/gallery" }]} />
      <section className="container-x pb-14 md:pb-24"><Gallery /></section>
      <CtaBand />
    </>
  );
}
