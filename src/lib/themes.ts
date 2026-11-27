export type Theme = {
  name: string;
  bg: string;
  surface: string;
  accent: string;
  text: string;
  muted: string;
  coverOverlay: string;
  thumb: string;
};

// Kunci = templates.slug di database
export const THEMES: Record<string, Theme> = {
  klasik: {
    name: "Klasik Emas",
    bg: "#fbf7f0",
    surface: "#ffffff",
    accent: "#a67c3d",
    text: "#3a2f25",
    muted: "#7a6a5a",
    coverOverlay: "linear-gradient(180deg, rgba(40,28,15,.55), rgba(40,28,15,.75))",
    thumb: "linear-gradient(135deg, #f3e7d3, #c9a46a)",
  },
  modern: {
    name: "Modern Minimal",
    bg: "#f5f5f4",
    surface: "#ffffff",
    accent: "#1c1917",
    text: "#1c1917",
    muted: "#57534e",
    coverOverlay: "linear-gradient(180deg, rgba(0,0,0,.45), rgba(0,0,0,.7))",
    thumb: "linear-gradient(135deg, #fafaf9, #a8a29e)",
  },
  botani: {
    name: "Botani Hijau",
    bg: "#f2f5ef",
    surface: "#ffffff",
    accent: "#4d6b45",
    text: "#26331f",
    muted: "#5d6b55",
    coverOverlay: "linear-gradient(180deg, rgba(25,40,20,.5), rgba(25,40,20,.78))",
    thumb: "linear-gradient(135deg, #e3ecdc, #7f9c72)",
  },
};

export function getTheme(slug: string | null | undefined): Theme {
  return THEMES[slug ?? ""] ?? THEMES.klasik;
}
