import type { NextConfig } from "next";

/**
 * Frontend-only static site: `npm run build` writes plain HTML/CSS/JS to ./out,
 * which can be hosted anywhere (Netlify, Vercel, Cloudflare Pages, cPanel…).
 * Appointments go from the browser to the clinic's Google Apps Script (see google-apps-script/).
 * Security headers for hosts that support them live in public/_headers.
 */
const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
