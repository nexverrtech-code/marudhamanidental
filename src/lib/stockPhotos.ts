/**
 * Stock photography (Unsplash, free licence — commercial use allowed, no attribution required).
 * Used until the clinic supplies its own photos: put real files in /public/clinic/… and
 * point the entries below (or clinic.gallery) at them — real photos always win.
 *
 * Stock images are never used for the doctors: those cards keep a neutral placeholder
 * until real portraits arrive, so patients are not shown someone who isn't their dentist.
 */
export type StockPhoto = { id: string; alt: string; page: string };

const p = (id: string, alt: string, page: string): StockPhoto => ({ id, alt, page });

export const STOCK = {
  chair: p("1728342057953-94bfad8f0e7e", "Modern dental chair beside a bright window", "a-white-dental-chair-in-a-room-with-a-window-44jaETSVX2I"),
  clinicRoom: p("1629909613654-28e377c37b09", "Bright, modern dental treatment room", "modern-dental-office-with-chair-and-equipment-e7MJLM5VGjY"),
  treatmentRoom: p("1598256989800-fe5f95da9787", "Dental treatment room with chair and equipment", "dental-chair-in-clinical-office-XJptUS8nbhs"),
  chairBlue: p("1643660526741-094639fbe53a", "Dental chair in a clean, calm treatment room", "a-dentist-chair-in-a-room-with-a-painting-on-the-wall-aFqSRokmw2E"),
  consultation: p("1777331903190-341a3dd0441b", "Dentist talking with a patient before treatment", "dentist-talking-to-patient-in-a-modern-dental-office-Bg81yWKZlMg"),
  xray: p("1588776814546-1ffcf47267a5", "Dentist reviewing dental X-rays", "dentist-examining-dental-x-ray-scans-v_2FRXEba94"),
  scan: p("1600170311833-c2cf5280ce49", "Digital dental scan on a tablet", "dentist-pointing-at-dental-scan-VckdJzo7ig0"),
  procedure: p("1588776814546-daab30f310ce", "Dental team carrying out a procedure", "dentists-performing-procedure-in-clinic-hl6uG9cHW5A"),
  treatment: p("1657470179447-0f5aa16daa91", "Dentist treating a patient", "a-dentist-working-on-a-patient-AWqHc49SU-c"),
  checkup: p("1606811971618-4486d14f3f99", "Dental check-up with mirror and probe", "dental-exam-with-mirror-and-tool-8BkF0sTC6Uo"),
  instruments: p("1606811856475-5e6fcdc6e509", "Dental mirror and explorer", "dental-mirror-and-explorer-tool-ux18C551ghI"),
  implant: p("1593022356769-11f762e25ed9", "Model of a dental implant with crown", "dental-implant-model-with-teeth-W9YEY6G8LVM"),
  aligners: p("1564420228450-d9a5bc8d6565", "Clear aligners and case", "hands-holding-dental-aligners-and-whitener-WFsNCIn8OF4"),
  smile: p("1489278353717-f64c6ee8a4d2", "A bright, healthy smile", "long-black-haired-woman-smiling-close-up-photography-1AhGNGKuhR0"),
  smileClose: p("1677026010083-78ec7f1b84ed", "Close-up of white, healthy teeth", "a-close-up-of-a-womans-mouth-with-white-teeth-RCQnbyQsnUg"),
};

export type StockKey = keyof typeof STOCK;

/** Unsplash CDN URL (Unsplash asks sites to hotlink its images). */
export const stockUrl = (key: StockKey, width = 1200) =>
  `https://images.unsplash.com/photo-${STOCK[key].id}?auto=format&fit=crop&w=${width}&q=75`;

/** Picture for each treatment page. */
export const treatmentPhoto: Record<string, StockKey> = {
  "general-dentistry": "checkup",
  "dental-implants": "implant",
  "root-canal-treatment": "xray",
  "teeth-whitening": "smileClose",
  "dental-cleaning-and-scaling": "checkup",
  "dental-fillings": "treatment",
  "dental-crowns": "implant",
  "dental-bridges": "scan",
  dentures: "consultation",
  "orthodontics-and-braces": "aligners",
  "clear-aligners": "aligners",
  "wisdom-tooth-removal": "procedure",
  "pediatric-dentistry": "chairBlue",
  "gum-treatment": "instruments",
  "cosmetic-dentistry": "smile",
  "smile-makeover": "smile",
};

/** Gallery order (mixed sizes in the grid). */
export const galleryStock: StockKey[] = ["clinicRoom", "consultation", "chair", "xray", "treatmentRoom", "scan", "chairBlue", "implant", "procedure", "smile"];
