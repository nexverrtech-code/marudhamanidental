import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, intro, light = false, align = "left", as: As = "h2" }: {
  eyebrow: string; title: ReactNode; intro?: ReactNode; light?: boolean; align?: "left" | "center"; as?: "h1" | "h2";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`eyebrow ${light ? "eyebrow-light" : ""}`}>{eyebrow}</p>
      <As className={`mt-4 font-display text-[clamp(1.65rem,4vw,3.25rem)] font-light leading-[1.08] ${light ? "text-ivory" : "text-navy"}`}>{title}</As>
      {intro && <p className={`mt-3 text-base md:mt-5 md:text-lg leading-relaxed ${light ? "text-ivory/70" : "text-navy/65"}`}>{intro}</p>}
    </div>
  );
}
