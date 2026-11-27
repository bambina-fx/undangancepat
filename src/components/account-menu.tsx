"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { setSoundEnabled, soundEnabled } from "@/lib/sound";

/** Tombol akun (inisial nama) dengan menu: Undangan, Profil, Panel Admin, Suara, Keluar. */
export function AccountMenu({
  name,
  email,
  isAdmin,
  signOut,
}: {
  name: string;
  email: string;
  isAdmin: boolean;
  signOut: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setSound(soundEnabled()), []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initials =
    (name || email)
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?";

  const item = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-stone-100";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1 pl-1 pr-3 text-sm shadow-[0_2px_0_0_#e7e5e4] transition active:translate-y-px"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">{initials}</span>
        <span className="hidden max-w-[140px] truncate sm:inline">{name || email}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-stone-400">⌄</motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-64 origin-top-right rounded-2xl border border-stone-200 bg-white p-2 shadow-xl"
          >
            <div className="border-b border-stone-100 px-3 pb-3 pt-2">
              <p className="truncate font-medium">{name || "Akun saya"}</p>
              <p className="truncate text-xs text-stone-500">{email}</p>
            </div>
            <div className="py-1">
              <Link href="/dashboard" className={item} role="menuitem">
                <span aria-hidden>✉</span> Undangan Saya
              </Link>
              <Link href="/dashboard/profil" className={item} role="menuitem">
                <span aria-hidden>👤</span> Profil
              </Link>
              {isAdmin && (
                <Link href="/admin" className={item} role="menuitem">
                  <span aria-hidden>⚙</span> Panel Admin
                </Link>
              )}
              <button
                className={item}
                role="menuitemcheckbox"
                aria-checked={sound}
                onClick={() => {
                  setSoundEnabled(!sound);
                  setSound(!sound);
                }}
              >
                <span aria-hidden>{sound ? "🔊" : "🔇"}</span> Suara klik: {sound ? "aktif" : "mati"}
              </button>
            </div>
            <form action={signOut} className="border-t border-stone-100 pt-1">
              <button className={`${item} text-red-700 hover:bg-red-50`} role="menuitem">
                <span aria-hidden>↪</span> Keluar
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
