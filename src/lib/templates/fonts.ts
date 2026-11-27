import { Amiri, Cinzel, Cormorant_Garamond, Fredoka, Great_Vibes, Inter, Montserrat, Playfair_Display } from "next/font/google";

// Huruf khusus template undangan. Hanya dimuat di halaman yang menampilkan undangan.
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--tf-cormorant" });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--tf-playfair" });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--tf-greatvibes" });
const amiri = Amiri({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--tf-amiri" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--tf-cinzel" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], variable: "--tf-montserrat" });
const fredoka = Fredoka({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--tf-fredoka" });
const inter = Inter({ subsets: ["latin"], variable: "--tf-inter" });

export const TEMPLATE_FONT_VARS = [cormorant, playfair, greatVibes, amiri, cinzel, montserrat, fredoka, inter]
  .map((f) => f.variable)
  .join(" ");

export type FontKey = "cormorant" | "playfair" | "greatvibes" | "amiri" | "cinzel" | "montserrat" | "fredoka" | "inter";

export const FONT_FAMILY: Record<FontKey, string> = {
  cormorant: "var(--tf-cormorant), Georgia, serif",
  playfair: "var(--tf-playfair), Georgia, serif",
  greatvibes: "var(--tf-greatvibes), cursive",
  amiri: "var(--tf-amiri), serif",
  cinzel: "var(--tf-cinzel), serif",
  montserrat: "var(--tf-montserrat), system-ui, sans-serif",
  fredoka: "var(--tf-fredoka), system-ui, sans-serif",
  inter: "var(--tf-inter), system-ui, sans-serif",
};

/** Pilihan huruf yang bisa dipilih client di editor. */
export const FONT_PAIRS: { key: string; label: string; heading: FontKey; body: FontKey }[] = [
  { key: "elegan", label: "Elegan (Cormorant)", heading: "cormorant", body: "cormorant" },
  { key: "klasik", label: "Klasik (Playfair)", heading: "playfair", body: "inter" },
  { key: "mewah", label: "Mewah (Cinzel)", heading: "cinzel", body: "cormorant" },
  { key: "script", label: "Tulisan tangan (Great Vibes)", heading: "greatvibes", body: "cormorant" },
  { key: "modern", label: "Modern (Montserrat)", heading: "montserrat", body: "inter" },
  { key: "ceria", label: "Ceria (Fredoka)", heading: "fredoka", body: "fredoka" },
  { key: "profesional", label: "Profesional (Inter)", heading: "inter", body: "inter" },
];
