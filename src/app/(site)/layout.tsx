import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { FloatingActions } from "@/components/site/FloatingActions";
import { ConsentAnalytics } from "@/components/site/ConsentAnalytics";
import { JsonLd, clinicJsonLd, websiteJsonLd } from "@/lib/seo";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <JsonLd data={[clinicJsonLd(), websiteJsonLd()]} />
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <FloatingActions />
      <ConsentAnalytics />
    </>
  );
}
