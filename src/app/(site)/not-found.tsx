import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[70vh] flex-col items-start justify-center pt-28">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-display text-5xl font-light">This page could not be found.</h1>
      <p className="mt-4 text-navy/65">The link may be out of date. Try one of these instead.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Home</Link>
        <Link href="/treatments" className="btn btn-ghost">Treatments</Link>
        <Link href="/appointment" className="btn btn-ghost">Book appointment</Link>
      </div>
    </section>
  );
}
