import Image from "next/image";
import { STOCK, stockUrl, type StockKey } from "@/lib/stockPhotos";

/**
 * Shows a real clinic photo when `src` is set (files go in /public/clinic/...).
 * Otherwise uses the given stock photo; with neither, renders a neutral branded panel.
 */
export function PhotoSlot({ src, stock, alt, label, className = "", priority = false, sizes = "(min-width: 1024px) 50vw, 100vw", width = 1200 }: {
  src?: string; stock?: StockKey; alt: string; label?: string; className?: string; priority?: boolean; sizes?: string; width?: number;
}) {
  const url = src || (stock ? stockUrl(stock, width) : "");
  const altText = src || !stock ? alt : STOCK[stock].alt;
  return (
    <div className={`relative overflow-hidden rounded-[var(--radius-card)] bg-ivory-deep ${className}`}>
      {url ? (
        <Image src={url} alt={altText} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div role="img" aria-label={alt} className="absolute inset-0 flex items-end bg-[linear-gradient(135deg,#EFEBE2,#E3ECEA)] p-5">
          <svg aria-hidden viewBox="0 0 40 40" className="absolute right-5 top-5 size-8 text-navy/15"><path fill="currentColor" d="M5 9h7l2-3h12l2 3h7v24H5zM20 13a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" /></svg>
          {label && <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-navy/45">{label}</span>}
        </div>
      )}
    </div>
  );
}
