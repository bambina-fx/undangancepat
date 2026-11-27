import type { EventType } from "../constants";
import type { FontKey } from "./fonts";

export type CoverStyle = "arch" | "frame" | "split" | "full" | "card" | "minimal" | "playful";
export type Ornament =
  | "islamic"
  | "javanese"
  | "lines"
  | "gold"
  | "floral"
  | "champagne"
  | "royal"
  | "marble"
  | "balloons"
  | "dino"
  | "space"
  | "princess"
  | "safari"
  | "ocean"
  | "leaves"
  | "damask"
  | "classic"
  | "batik"
  | "sunset"
  | "grid"
  | "none";

export type TemplateDef = {
  slug: string;
  name: string;
  eventType: EventType;
  minTier: number; // 1 basic, 3 premium
  tagline: string;
  palette: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    accent2: string;
    onAccent: string;
    line: string;
  };
  cover: CoverStyle;
  coverBg: string; // CSS background untuk cover tanpa foto
  overlay?: [string, string]; // warna lapisan di atas foto cover (atas, bawah)
  coverInk?: "light" | "dark"; // warna teks cover tanpa foto (bawaan: terang untuk frame/full/minimal)
  ornament: Ornament;
  heading: FontKey;
  body: FontKey;
  script?: FontKey; // nama besar di cover
  upper?: boolean; // judul huruf kapital
  rounded?: "none" | "md" | "xl" | "full";
  dark?: boolean;
};

const T = (d: TemplateDef) => d;

export const TEMPLATES: TemplateDef[] = [
  /* ============ PERNIKAHAN ============ */
  T({
    slug: "islami-sage", name: "Islami Sage", eventType: "wedding", minTier: 1,
    tagline: "Putih lembut & hijau sage dengan pola geometris islami",
    palette: { bg: "#f6f7f2", surface: "#ffffff", text: "#2f3a2f", muted: "#6b766a", accent: "#7d9578", accent2: "#c9b27c", onAccent: "#ffffff", line: "#dfe5d9" },
    cover: "arch", coverBg: "linear-gradient(180deg,#eef2ea,#d8e2d3)", ornament: "islamic",
    heading: "cormorant", body: "cormorant", script: "greatvibes", rounded: "xl",
  }),
  T({
    slug: "jawa-keraton", name: "Jawa Keraton", eventType: "wedding", minTier: 1,
    tagline: "Nuansa keraton: cokelat sogan, emas, motif kawung & gunungan",
    palette: { bg: "#f4ecdf", surface: "#fbf6ee", text: "#3b2616", muted: "#7a5d45", accent: "#8a5a2b", accent2: "#c9a24a", onAccent: "#fff8ea", line: "#e2cfb0" },
    cover: "frame", overlay: ["rgba(46,27,14,.55)", "rgba(46,27,14,.92)"], coverBg: "radial-gradient(circle at 50% 30%,#6b4423,#2e1b0e)", ornament: "javanese",
    heading: "cinzel", body: "cormorant", script: "greatvibes", rounded: "md",
  }),
  T({
    slug: "modern-mono", name: "Modern Mono", eventType: "wedding", minTier: 1,
    tagline: "Hitam putih, huruf tegas, banyak ruang kosong",
    palette: { bg: "#ffffff", surface: "#f5f5f4", text: "#111111", muted: "#6b6b6b", accent: "#111111", accent2: "#a3a3a3", onAccent: "#ffffff", line: "#e5e5e5" },
    cover: "split", coverBg: "#111111", ornament: "lines",
    heading: "montserrat", body: "inter", upper: true, rounded: "none",
  }),
  T({
    slug: "mewah-gelap", name: "Mewah Gelap", eventType: "wedding", minTier: 1,
    tagline: "Latar hitam pekat dengan aksen emas yang berkilau",
    palette: { bg: "#0e0c0a", surface: "#17140f", text: "#f3e9d2", muted: "#b5a888", accent: "#d4af37", accent2: "#8c6d1f", onAccent: "#0e0c0a", line: "#3a3122" },
    cover: "frame", overlay: ["rgba(14,12,10,.45)", "rgba(14,12,10,.92)"], coverBg: "radial-gradient(circle at 50% 20%,#2a2214,#0a0907)", ornament: "gold",
    heading: "cinzel", body: "cormorant", script: "greatvibes", rounded: "md", dark: true,
  }),
  T({
    slug: "rustic-bunga", name: "Rustic Bunga", eventType: "wedding", minTier: 1,
    tagline: "Krem hangat, bunga dusty pink & dedaunan",
    palette: { bg: "#fbf5ef", surface: "#ffffff", text: "#4a3a33", muted: "#8a7468", accent: "#c07d6b", accent2: "#8fa07e", onAccent: "#ffffff", line: "#eedfd4" },
    cover: "card", coverBg: "linear-gradient(160deg,#f7e8de,#efd5c8)", ornament: "floral",
    heading: "cormorant", body: "cormorant", script: "greatvibes", rounded: "xl",
  }),
  // ---- Elegan (Premium & Platinum)
  T({
    slug: "champagne-elegan", name: "Champagne Elegan", eventType: "wedding", minTier: 3,
    tagline: "Ivory & champagne dengan garis emas tipis",
    palette: { bg: "#fbf8f2", surface: "#ffffff", text: "#3d3428", muted: "#8a7d68", accent: "#b89a5e", accent2: "#e7d8b6", onAccent: "#ffffff", line: "#ece2cd" },
    cover: "arch", coverBg: "linear-gradient(180deg,#f6efe1,#e9dcc0)", ornament: "champagne",
    heading: "cormorant", body: "cormorant", script: "greatvibes", rounded: "xl",
  }),
  T({
    slug: "royal-navy", name: "Royal Navy", eventType: "wedding", minTier: 3,
    tagline: "Biru tua kerajaan berpadu emas",
    palette: { bg: "#0f1b33", surface: "#162545", text: "#eef1f8", muted: "#aab4cc", accent: "#d6b46a", accent2: "#3b5287", onAccent: "#0f1b33", line: "#2a3c66" },
    cover: "frame", overlay: ["rgba(15,27,51,.5)", "rgba(15,27,51,.93)"], coverBg: "radial-gradient(circle at 50% 25%,#23375f,#0a1324)", ornament: "royal",
    heading: "cinzel", body: "cormorant", script: "greatvibes", rounded: "md", dark: true,
  }),
  T({
    slug: "marmer-putih", name: "Marmer Putih", eventType: "wedding", minTier: 3,
    tagline: "Tekstur marmer putih, tipografi klasik, aksen emas",
    palette: { bg: "#f7f7f5", surface: "#ffffff", text: "#2b2b2b", muted: "#7b7b78", accent: "#a88a4a", accent2: "#d9d9d4", onAccent: "#ffffff", line: "#e6e6e1" },
    cover: "full", coverInk: "dark", overlay: ["rgba(40,40,40,.1)", "rgba(30,30,30,.8)"], coverBg: "linear-gradient(135deg,#fdfdfb 0%,#ecece8 40%,#fafaf7 60%,#e4e4df 100%)", ornament: "marble",
    heading: "playfair", body: "cormorant", script: "greatvibes", rounded: "md",
  }),

  /* ============ ULANG TAHUN ANAK ============ */
  T({
    slug: "balon-ceria", name: "Balon Ceria", eventType: "birthday", minTier: 1,
    tagline: "Balon warna-warni yang melayang",
    palette: { bg: "#fff8ef", surface: "#ffffff", text: "#3a2e5c", muted: "#7b6f9b", accent: "#ff6b8b", accent2: "#ffc93c", onAccent: "#ffffff", line: "#ffe3c2" },
    cover: "playful", coverBg: "linear-gradient(180deg,#ffe9f0,#fff3d6)", ornament: "balloons",
    heading: "fredoka", body: "fredoka", rounded: "full",
  }),
  T({
    slug: "dunia-dino", name: "Dunia Dino", eventType: "birthday", minTier: 1,
    tagline: "Petualangan bersama dinosaurus",
    palette: { bg: "#f2f8e8", surface: "#ffffff", text: "#24401d", muted: "#5d7a52", accent: "#4f9d3a", accent2: "#ff9f1c", onAccent: "#ffffff", line: "#d6e8c4" },
    cover: "playful", coverBg: "linear-gradient(180deg,#dff0c8,#f7f1d4)", ornament: "dino",
    heading: "fredoka", body: "fredoka", rounded: "full",
  }),
  T({
    slug: "petualangan-angkasa", name: "Petualangan Angkasa", eventType: "birthday", minTier: 1,
    tagline: "Roket, planet, dan bintang-bintang",
    palette: { bg: "#0f1638", surface: "#18214d", text: "#f4f6ff", muted: "#b3bbe6", accent: "#ffcf4a", accent2: "#7c5cff", onAccent: "#0f1638", line: "#2a3570" },
    cover: "playful", coverBg: "radial-gradient(circle at 70% 20%,#2c2f7a,#0a0f2c)", ornament: "space",
    heading: "fredoka", body: "fredoka", rounded: "full", dark: true,
  }),
  T({
    slug: "putri-istana", name: "Putri Istana", eventType: "birthday", minTier: 1,
    tagline: "Mahkota, kilau, dan warna pink lembut",
    palette: { bg: "#fff4f8", surface: "#ffffff", text: "#5a2a4a", muted: "#9a6a88", accent: "#e46aa8", accent2: "#b48ce6", onAccent: "#ffffff", line: "#fbd9e8" },
    cover: "playful", coverBg: "linear-gradient(180deg,#ffe0ee,#efe2ff)", ornament: "princess",
    heading: "fredoka", body: "fredoka", script: "greatvibes", rounded: "full",
  }),
  T({
    slug: "safari-hutan", name: "Safari Hutan", eventType: "birthday", minTier: 1,
    tagline: "Daun tropis dan jejak hewan",
    palette: { bg: "#fbf7e9", surface: "#ffffff", text: "#3b3418", muted: "#7a7048", accent: "#e39b1b", accent2: "#3f7d4f", onAccent: "#ffffff", line: "#efe4bd" },
    cover: "playful", coverBg: "linear-gradient(180deg,#f6ecc7,#e3eed0)", ornament: "safari",
    heading: "fredoka", body: "fredoka", rounded: "full",
  }),
  T({
    slug: "bawah-laut", name: "Bawah Laut", eventType: "birthday", minTier: 1,
    tagline: "Gelembung, ikan, dan birunya laut",
    palette: { bg: "#ecf8fc", surface: "#ffffff", text: "#123a52", muted: "#4f7890", accent: "#1aa3c9", accent2: "#ff8a5b", onAccent: "#ffffff", line: "#cdebf4" },
    cover: "playful", coverBg: "linear-gradient(180deg,#bfe9f7,#e6f7fc)", ornament: "ocean",
    heading: "fredoka", body: "fredoka", rounded: "full",
  }),

  /* ============ MEET KELUARGA ============ */
  T({
    slug: "kehangatan-keluarga", name: "Kehangatan Keluarga", eventType: "family", minTier: 1,
    tagline: "Hangat dan akrab, terakota & dedaunan",
    palette: { bg: "#fbf4ec", surface: "#ffffff", text: "#45302a", muted: "#86685c", accent: "#b8643f", accent2: "#7f8f5a", onAccent: "#ffffff", line: "#efdccb" },
    cover: "card", coverBg: "linear-gradient(160deg,#f6e3d2,#ecd2bb)", ornament: "leaves",
    heading: "playfair", body: "inter", rounded: "xl",
  }),
  T({
    slug: "emas-mewah", name: "Emas Mewah", eventType: "family", minTier: 1,
    tagline: "Merah marun pekat dengan ornamen emas",
    palette: { bg: "#2a0d12", surface: "#3a141b", text: "#f6e7d0", muted: "#c9a990", accent: "#d8b25c", accent2: "#7a2230", onAccent: "#2a0d12", line: "#55242c" },
    cover: "frame", overlay: ["rgba(42,13,18,.5)", "rgba(42,13,18,.93)"], coverBg: "radial-gradient(circle at 50% 25%,#5a1a25,#1c070b)", ornament: "damask",
    heading: "cinzel", body: "cormorant", rounded: "md", dark: true,
  }),
  T({
    slug: "klasik-mewah", name: "Klasik Mewah", eventType: "family", minTier: 1,
    tagline: "Ivory, hijau zamrud, dan bingkai emas klasik",
    palette: { bg: "#f8f5ee", surface: "#ffffff", text: "#1f3128", muted: "#5f6f66", accent: "#1f4a3a", accent2: "#c2a35a", onAccent: "#f8f5ee", line: "#e3ddcc" },
    cover: "frame", coverInk: "dark", overlay: ["rgba(31,74,58,.45)", "rgba(20,48,38,.92)"], coverBg: "linear-gradient(180deg,#f1ece0,#e3dccb)", ornament: "classic",
    heading: "cinzel", body: "cormorant", rounded: "md",
  }),
  T({
    slug: "batik-nusantara", name: "Batik Nusantara", eventType: "family", minTier: 1,
    tagline: "Biru indigo dengan motif kawung",
    palette: { bg: "#eef1f7", surface: "#ffffff", text: "#1c2747", muted: "#56628a", accent: "#2b3f7a", accent2: "#c79b45", onAccent: "#ffffff", line: "#d6dcec" },
    cover: "arch", coverInk: "light", coverBg: "linear-gradient(180deg,#2b3f7a,#18244a)", ornament: "batik",
    heading: "playfair", body: "inter", rounded: "xl",
  }),
  T({
    slug: "taman-sore", name: "Taman Sore", eventType: "family", minTier: 1,
    tagline: "Gradasi senja yang lembut dan santai",
    palette: { bg: "#fff6f0", surface: "#ffffff", text: "#4a2f2a", muted: "#8f6d63", accent: "#e07a5f", accent2: "#f2cc8f", onAccent: "#ffffff", line: "#f6dfd2" },
    cover: "full", coverInk: "dark", overlay: ["rgba(224,122,95,.15)", "rgba(74,47,42,.88)"], coverBg: "linear-gradient(180deg,#f6b38e 0%,#f2cc8f 55%,#fff1e0 100%)", ornament: "sunset",
    heading: "playfair", body: "inter", rounded: "xl",
  }),

  /* ============ MEET BISNIS ============ */
  T({
    slug: "executive-navy", name: "Executive Navy", eventType: "business", minTier: 1,
    tagline: "Biru tua korporat, rapi dan berwibawa",
    palette: { bg: "#ffffff", surface: "#f4f6fa", text: "#0f1d33", muted: "#5b6880", accent: "#14284b", accent2: "#3f7bd6", onAccent: "#ffffff", line: "#e2e7f0" },
    cover: "split", coverBg: "#14284b", ornament: "grid",
    heading: "inter", body: "inter", rounded: "md",
  }),
  T({
    slug: "monochrome-pro", name: "Monochrome Pro", eventType: "business", minTier: 1,
    tagline: "Hitam, putih, abu-abu. Tegas dan modern",
    palette: { bg: "#fafafa", surface: "#ffffff", text: "#0a0a0a", muted: "#6b6b6b", accent: "#0a0a0a", accent2: "#d4d4d4", onAccent: "#ffffff", line: "#e5e5e5" },
    cover: "minimal", coverBg: "#0a0a0a", ornament: "lines",
    heading: "montserrat", body: "inter", upper: true, rounded: "none",
  }),
  T({
    slug: "slate-minimal", name: "Slate Minimal", eventType: "business", minTier: 1,
    tagline: "Abu slate dengan aksen teal yang tenang",
    palette: { bg: "#f6f7f8", surface: "#ffffff", text: "#1e2a32", muted: "#5f6b73", accent: "#0f766e", accent2: "#94a3b8", onAccent: "#ffffff", line: "#e2e8f0" },
    cover: "minimal", coverBg: "linear-gradient(135deg,#1e2a32,#334155)", ornament: "grid",
    heading: "montserrat", body: "inter", rounded: "md",
  }),
  T({
    slug: "gala-malam", name: "Gala Malam", eventType: "business", minTier: 1,
    tagline: "Charcoal elegan untuk gala dinner & malam apresiasi",
    palette: { bg: "#141414", surface: "#1d1d1d", text: "#f2f0eb", muted: "#a8a49b", accent: "#c8b27a", accent2: "#3a3a3a", onAccent: "#141414", line: "#2e2e2e" },
    cover: "minimal", coverBg: "radial-gradient(circle at 50% 0%,#2a2a2a,#0d0d0d)", ornament: "lines",
    heading: "cormorant", body: "inter", rounded: "md", dark: true,
  }),
];

export function getTemplate(slug: string | null | undefined): TemplateDef {
  return TEMPLATES.find((t) => t.slug === slug) ?? TEMPLATES[0];
}

export function templatesFor(eventType: EventType) {
  return TEMPLATES.filter((t) => t.eventType === eventType);
}
