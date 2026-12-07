import { clinic } from "@/lib/clinic";
import { pageMeta } from "@/lib/seo";
import { BookingSuccess } from "@/components/booking/BookingSuccess";

export const metadata = pageMeta({ title: "Request received", description: `Your appointment request at ${clinic.name} has been received.`, path: "/appointment/success", noindex: true });

export default function SuccessPage() {
  return (
    <section className="container-x pb-16 md:pb-28 pt-28 md:pt-44">
      <BookingSuccess phone={clinic.phone} phoneE164={clinic.phoneE164} />
    </section>
  );
}
