import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "UndanganCepat — Undangan Digital Pernikahan, Ulang Tahun & Acara",
  description:
    "Buat undangan digital elegan dengan nama tamu, RSVP, ucapan, dan musik dalam hitungan menit. Mulai dari Rp15.000.",
  applicationName: "UndanganCepat",
  appleWebApp: { title: "UndanganCepat", capable: true, statusBarStyle: "default" },
  openGraph: { siteName: "UndanganCepat", locale: "id_ID", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#9a6b3f",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
