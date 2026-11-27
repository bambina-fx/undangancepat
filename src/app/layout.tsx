import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const sans = Inter({ variable: "--font-sans", subsets: ["latin"] });
const serif = Playfair_Display({ variable: "--font-serif", subsets: ["latin"], style: ["normal", "italic"] });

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
      <body className={`${sans.variable} ${serif.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
