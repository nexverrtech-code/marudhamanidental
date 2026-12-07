import Link from "next/link";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <nav aria-label="Breadcrumb" className="text-xs text-navy/55">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-navy">Home</Link></li>
          {items.map((it, i) => (
            <li key={it.path} className="flex items-center gap-2">
              <span aria-hidden>/</span>
              {i === items.length - 1 ? <span aria-current="page" className="text-navy">{it.name}</span> : <Link href={it.path} className="hover:text-navy">{it.name}</Link>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
