// Huruf template disimpan di dalam project (paket @fontsource), jadi build
// tidak perlu mengunduh dari Google Fonts dan tidak bisa gagal karena jaringan.
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/fredoka/400.css";
import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";

// Dipertahankan agar komponen lama tetap jalan (dulu berisi kelas next/font)
export const TEMPLATE_FONT_VARS = "";

export type FontKey = "cormorant" | "playfair" | "greatvibes" | "amiri" | "cinzel" | "montserrat" | "fredoka" | "inter";

export const FONT_FAMILY: Record<FontKey, string> = {
  cormorant: "'Cormorant Garamond', Georgia, serif",
  playfair: "'Playfair Display', Georgia, serif",
  greatvibes: "'Great Vibes', cursive",
  amiri: "'Amiri', serif",
  cinzel: "'Cinzel', serif",
  montserrat: "'Montserrat', system-ui, sans-serif",
  fredoka: "'Fredoka', system-ui, sans-serif",
  inter: "'Inter', system-ui, sans-serif",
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
