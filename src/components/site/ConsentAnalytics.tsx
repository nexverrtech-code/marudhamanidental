"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clinic } from "@/lib/clinic";

const KEY = "df-analytics-consent";
type Consent = "granted" | "denied" | null;

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

/** Sends a GA4 event (and a dataLayer event for GTM). No-op until the visitor accepts analytics. */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") window.gtag("event", name, params);
  else if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: name, ...params });
}

/**
 * Google Analytics 4 (or Google Tag Manager) with a consent banner.
 * Nothing loads until the visitor accepts. Also records:
 *  - phone_click, whatsapp_click, email_click, directions_click (any matching link on the site)
 *  - page_view on client-side navigation
 *  - appointment_form_start / appointment_submit / appointment_request / appointment_error (booking form)
 */
export function ConsentAnalytics() {
  const { gaId, gtmId } = clinic.integrations;
  const [consent, setConsent] = useState<Consent>("denied");
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    try { setConsent((localStorage.getItem(KEY) as Consent) ?? null); } catch { setConsent(null); }
  }, []);

  // Outbound contact clicks, wherever they appear.
  useEffect(() => {
    if (consent !== "granted") return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") ?? "";
      const location = a?.closest("header,footer,main,aside,[data-track-area]")?.tagName.toLowerCase();
      if (href.startsWith("tel:")) trackEvent("phone_click", { link_location: location });
      else if (href.includes("wa.me/") || href.includes("api.whatsapp.com")) trackEvent("whatsapp_click", { link_location: location });
      else if (href.startsWith("mailto:")) trackEvent("email_click", { link_location: location });
      else if (href.includes("google.com/maps")) trackEvent("directions_click", { link_location: location });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [consent]);

  // GA4 records the first page view itself; send the rest on client navigation.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (consent === "granted" && gaId && !gtmId) trackEvent("page_view", { page_path: pathname, page_location: window.location.href });
  }, [pathname, consent, gaId, gtmId]);

  if (!gaId && !gtmId) return null;

  const choose = (value: "granted" | "denied") => {
    try { localStorage.setItem(KEY, value); } catch {}
    setConsent(value);
  };

  return (
    <>
      {consent === "granted" && gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}
      {consent === "granted" && gaId && !gtmId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {consent === null && (
        <div role="dialog" aria-live="polite" aria-label="Cookie preferences" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-2xl bg-navy p-5 text-sm text-ivory shadow-[var(--shadow-lift)] md:bottom-8">
          <p>
            We use optional analytics cookies to understand how visitors use this site. No medical information is shared.{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2">Privacy policy</Link>
          </p>
          <div className="mt-4 flex gap-3">
            <button className="btn btn-light !py-2.5" onClick={() => choose("granted")}>Accept</button>
            <button className="btn !py-2.5 border border-ivory/30 text-ivory" onClick={() => choose("denied")}>Decline</button>
          </div>
        </div>
      )}
    </>
  );
}
