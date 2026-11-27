import type { MetadataRoute } from "next";

// Dipakai saat website "ditambahkan ke layar utama" di HP
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UndanganCepat — Undangan Digital",
    short_name: "UndanganCepat",
    description: "Buat undangan digital pernikahan, ulang tahun, dan acara dalam hitungan menit.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#faf6f0",
    theme_color: "#9a6b3f",
    lang: "id",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
