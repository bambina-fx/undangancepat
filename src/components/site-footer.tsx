import Link from "next/link";
import { BRAND, Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-stone-500">
            Undangan digital untuk pernikahan, ulang tahun, acara keluarga, dan bisnis.
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold">Produk</p>
          <Link href="/#acara" className="block text-stone-500 hover:text-ink">Jenis acara</Link>
          <Link href="/#paket" className="block text-stone-500 hover:text-ink">Paket & harga</Link>
          <Link href="/#faq" className="block text-stone-500 hover:text-ink">FAQ</Link>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold">Informasi</p>
          <Link href="/syarat" className="block text-stone-500 hover:text-ink">Syarat & Ketentuan</Link>
          <Link href="/privasi" className="block text-stone-500 hover:text-ink">Kebijakan Privasi</Link>
        </div>
      </div>
      <p className="border-t border-stone-100 py-5 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} {BRAND}. Semua hak dilindungi.
      </p>
    </footer>
  );
}
