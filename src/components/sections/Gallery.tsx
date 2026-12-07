import { clinic } from "@/lib/clinic";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { STOCK, galleryStock, type StockKey } from "@/lib/stockPhotos";

export function Gallery({ limit }: { limit?: number }) {
  const photos: { src: string; alt: string; stock?: StockKey }[] = clinic.gallery.length
    ? clinic.gallery
    : galleryStock.map((k) => ({ src: "", alt: STOCK[k].alt, stock: k }));
  const list = limit ? photos.slice(0, limit) : photos;
  return (
    <div className="grid auto-rows-[130px] grid-cols-2 gap-3 sm:auto-rows-[180px] md:auto-rows-[220px] md:gap-4 md:grid-cols-4">
      {list.map((p, i) => (
        <PhotoSlot
          key={p.alt + i}
          src={p.src || undefined}
          alt={p.alt}
          stock={p.stock}
          width={i % 5 === 0 ? 1000 : 600}
          className={`${i % 5 === 0 ? "col-span-2 row-span-2" : i % 5 === 3 ? "md:col-span-2" : ""} ${limit && i === 5 ? "max-md:hidden" : ""}`}
          sizes="(min-width: 768px) 25vw, 50vw"
        />
      ))}
    </div>
  );
}
