# DENTFLOW: Dr. C. Marudhamani Dental Clinic website

A frontend-only static website built with Next.js, Tailwind CSS and a Three.js 3D tooth hero.
It has no server and no database. Appointment requests go straight from the browser to the clinic's
Google Apps Script, which writes them to Google Sheets and sends the emails.

```
Browser ──POST──▶ Google Apps Script (clinic's Google account)
                    ├─▶ Google Sheet "DENTFLOW – APPOINTMENT MANAGEMENT"
                    └─▶ Gmail: clinic notification + patient emails
Browser ──consent──▶ Google Analytics 4 / Tag Manager
```

## Run locally

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
```

When `NEXT_PUBLIC_APPOINTMENT_ENDPOINT` is empty, the booking form runs in **demo mode** in development.
It returns reference `DF-DEMO-0000` and sends nothing.

## Build and deploy

```bash
npm run build      # writes the static site to ./out
npm run preview    # serves ./out locally to check it
```

Upload the `out/` folder to any static host: Netlify, Vercel, Cloudflare Pages, GitHub Pages, or cPanel/Hostinger `public_html`.
Set the environment variables in the host's build settings before building.
`public/_headers` adds the security headers on Netlify and Cloudflare Pages.

## Environment variables

All variables are public build-time settings. See `.env.example`. The important ones:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Live domain, used for the canonical URLs, sitemap and structured data |
| `NEXT_PUBLIC_APPOINTMENT_ENDPOINT` | Apps Script Web App URL (see `google-apps-script/README.md`) |
| `NEXT_PUBLIC_GA_ID` | GA4 measurement ID (`G-XXXX`) |
| `NEXT_PUBLIC_GTM_ID` | Optional Google Tag Manager container (`GTM-XXXX`), used instead of direct GA4 |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console verification token |
| `NEXT_PUBLIC_CLINIC_*` | Phone, WhatsApp, email, address and map link |

## Analytics

Google Analytics and Tag Manager load only after the visitor accepts the cookie banner.
GA4 receives these events:

- `appointment_form_start`
- `appointment_submit`
- `appointment_request` (on the success page; mark it as a **key event** in GA4)
- `appointment_error`
- `phone_click`
- `whatsapp_click`
- `email_click`
- `directions_click`

## Appointments setup

Follow [`google-apps-script/README.md`](google-apps-script/README.md). It covers creating the sheet, deploying the script
and how the reception team confirms, reschedules or cancels appointments from the sheet.

## Before launch: confirm with the clinic

- Street address, postcode and map coordinates (`src/lib/clinic.ts` and `CONFIG` in `Code.gs`)
- Real clinic photos, doctor photos and logo (put them in `public/clinic/…`)
- Facilities list. Items stay hidden until marked `confirmed: true`.
- Real, consented testimonials only. The page shows a link to Google reviews until then.
- The dentist must review every treatment page (`src/lib/treatments.ts`).
- A legal review of the privacy policy and terms pages.
