"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "./logo";
import { SoundToggle } from "./sound-provider";

const NAV = [
  { href: "/#acara", label: "Acara" },
  { href: "/template", label: "Template" },
  { href: "/#fitur", label: "Fitur" },
  { href: "/#paket", label: "Paket" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader({ loggedIn = false }: { loggedIn?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,padding,border-color] duration-300 ${
        scrolled ? "border-b border-stone-200/70 bg-white/90 py-2 backdrop-blur-md" : "bg-transparent py-3 sm:py-4"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 text-stone-600 transition hover:bg-black/5 hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <SoundToggle className="hidden text-stone-600 sm:flex" />
          {loggedIn ? (
            <Link href="/dashboard" className="btn-primary px-3 py-2 sm:px-5 sm:py-2.5">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/masuk" className="btn-outline px-3 py-2 sm:px-5 sm:py-2.5">
                Masuk
              </Link>
              <Link href="/daftar" className="btn-primary px-3 py-2 sm:px-5 sm:py-2.5">
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
