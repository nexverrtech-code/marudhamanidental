import type { Doctor } from "@/lib/clinic";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

export function DoctorCard({ doctor, detailed = false }: { doctor: Doctor; detailed?: boolean }) {
  return (
    <article id={doctor.id} className="group grid scroll-mt-28 items-start gap-5 sm:grid-cols-[14rem_1fr] sm:gap-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10">
      <PhotoSlot src={doctor.photo} alt={`Portrait of ${doctor.name}`} label="Doctor portrait" className="aspect-[4/5] w-full max-sm:mx-auto max-sm:max-w-[20rem]" sizes="(min-width: 768px) 30vw, 90vw" />
      <div className="flex flex-col justify-end md:pb-2">
        <p className="eyebrow">{doctor.role}</p>
        <h3 className="mt-1.5 font-display text-xl font-light text-navy sm:text-2xl md:mt-3 md:text-3xl">{doctor.name}</h3>
        <p className="mt-1 text-xs font-semibold tracking-wide text-champagne-ink md:mt-2 md:text-sm">{doctor.qualification} · {doctor.specialization}</p>
        <p className="mt-2 text-sm leading-relaxed text-navy/70 md:mt-5 md:text-base">{doctor.bio}</p>
        {detailed && (
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
            {doctor.experienceYears && (<div><dt className="text-navy/50">Experience</dt><dd className="mt-1 font-medium tabular">{doctor.experienceYears} years</dd></div>)}
            <div><dt className="text-navy/50">Availability</dt><dd className="mt-1 font-medium">{doctor.availability}</dd></div>
          </dl>
        )}
      </div>
    </article>
  );
}
