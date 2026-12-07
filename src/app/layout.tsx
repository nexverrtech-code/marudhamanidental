import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { clinic } from "@/lib/clinic";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], display: "swap", weight: ["300", "400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(clinic.url),
  title: {
    default: `${clinic.name} | Dentist in ${clinic.address.city}`,
    template: `%s | ${clinic.name}`,
  },
  description: `${clinic.name} in ${clinic.address.city} offers implants, root canal treatment, braces, aligners, oral surgery and family dentistry. Request an appointment online.`,
  applicationName: clinic.name,
  openGraph: { type: "website", siteName: clinic.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  verification: clinic.integrations.searchConsole ? { google: clinic.integrations.searchConsole } : undefined,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${sora.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
