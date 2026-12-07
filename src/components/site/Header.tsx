"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { clinic } from "@/lib/clinic";
import { Logo } from "./Logo";

const nav = [
  { href: "/about", label: "About" },
  { href: "/doctors", label: "Doctors" },
  { href: "/treatments", label: "Treatments" },
  { href: "/technology", label: "Technology" },
  { href: "/patient-guide", label: "Patient Guide" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open ? "bg-ivory/95 backdrop-blur-md shadow-[0_1px_0_var(--color-line)]" : "bg-transparent"
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-ivory">
        Skip to content
      </a>
      <div className="container-x flex h-18 items-center justify-between gap-6 py-4">
        <Link href="/" aria-label={`${clinic.name} home`} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative text-[0.86rem] font-medium transition-colors hover:text-navy ${active ? "text-navy" : "text-navy/65"}`}
                  >
                    {item.label}
                    {active && <span className="absolute -bottom-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-champagne" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a href={`tel:${clinic.phoneE164}`} className="hidden text-sm font-medium text-navy/70 hover:text-navy xl:inline tabular">
            {clinic.phone}
          </a>
          <Link href="/appointment" className="btn btn-primary hidden sm:inline-flex !py-3 !px-5">
            Book appointment
          </Link>
          <button
            type="button"
            className="lg:hidden inline-flex size-11 items-center justify-center rounded-full border border-navy/15"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 block h-px w-5 bg-navy transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 block h-px w-5 bg-navy transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        hidden={!open}
        className="lg:hidden h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-ivory"
      >
        <nav aria-label="Mobile" className="container-x flex flex-col gap-1 py-8">
          {[{ href: "/", label: "Home" }, ...nav, { href: "/gallery", label: "Gallery" }, { href: "/testimonials", label: "Testimonials" }].map((item) => (
            <Link key={item.href} href={item.href} className="border-b border-line py-4 font-display text-2xl text-navy">
              {item.label}
            </Link>
          ))}
          <Link href="/appointment" className="btn btn-primary mt-8">Book an appointment</Link>
          <a href={`tel:${clinic.phoneE164}`} className="btn btn-ghost mt-3">Call {clinic.phone}</a>
        </nav>
      </div>
    </header>
  );
}
