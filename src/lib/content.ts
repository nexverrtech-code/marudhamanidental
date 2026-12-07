import { clinic } from "./clinic";

const isDev = process.env.NODE_ENV !== "production";

/** Confirmed facilities on the live site; drafts too during development (flagged). */
export const visibleFacilities = () =>
  clinic.facilities.filter((f) => f.confirmed || isDev).map((f) => ({ ...f, draft: !f.confirmed }));

export const journey = [
  { title: "Request", text: "Choose a time online, by phone or on WhatsApp." },
  { title: "Confirm", text: "Our team calls to confirm your appointment." },
  { title: "Consult", text: "A careful examination and an honest conversation." },
  { title: "Plan", text: "Clear options, timelines and costs — before any treatment." },
  { title: "Care", text: "Treatment at a pace that is comfortable for you." },
  { title: "Follow-up", text: "Reviews and reminders to keep your smile healthy." },
];

export const specialties = [
  { title: "Oral & maxillofacial surgery", text: "Surgical extractions, wisdom teeth, jaw and facial trauma care.", href: "/treatments/wisdom-tooth-removal" },
  { title: "Implants & tooth replacement", text: "Implants, bridges and dentures planned around your bone and bite.", href: "/treatments/dental-implants" },
  { title: "Root canal & restorations", text: "Saving natural teeth with root canal treatment, fillings and crowns.", href: "/treatments/root-canal-treatment" },
  { title: "Braces & aligners", text: "Straighter teeth and a healthier bite for teens and adults.", href: "/treatments/orthodontics-and-braces" },
  { title: "Cosmetic dentistry", text: "Whitening and smile design that still looks like you.", href: "/treatments/cosmetic-dentistry" },
  { title: "Family & children's dentistry", text: "Gentle check-ups, cleaning and prevention for every age.", href: "/treatments/pediatric-dentistry" },
];
