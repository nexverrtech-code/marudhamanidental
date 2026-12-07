import type { ReactNode } from "react";
import type { StockKey } from "@/lib/stockPhotos";
import { Breadcrumbs } from "./Breadcrumbs";
import { PhotoSlot } from "./PhotoSlot";

export function PageHero({ eyebrow, title, intro, crumbs, children, image, imageAlt }: {
  eyebrow: string; title: ReactNode; intro?: ReactNode; crumbs: { name: string; path: string }[]; children?: ReactNode;
  /** Stock photo shown beside the heading (below it on phones). */
  image?: StockKey; imageAlt?: string;
}) {
  return (
    <section className="relative overflow-hidden pb-10 pt-24 md:pb-24 md:pt-44">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-teal/15 blur-3xl" />
      <div className={`container-x relative ${image ? "lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-14" : ""}`}>
        <div>
          <Breadcrumbs items={crumbs} />
          <p className="eyebrow mt-7 md:mt-10">{eyebrow}</p>
          <h1 className="mt-3 max-w-4xl md:mt-5 font-display text-[clamp(1.9rem,5.5vw,4.5rem)] font-light leading-[1.04] text-navy">{title}</h1>
          {intro && <p className="mt-4 max-w-2xl text-base md:mt-6 md:text-lg leading-relaxed text-navy/65">{intro}</p>}
          {children}
        </div>
        {image && (
          <PhotoSlot stock={image} alt={imageAlt ?? ""} priority width={1100} className="mt-7 aspect-[16/9] md:mt-12 lg:mt-0 lg:aspect-[4/3]" sizes="(min-width: 1024px) 42vw, 100vw" />
        )}
      </div>
    </section>
  );
}
