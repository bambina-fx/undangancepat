"use client";

import { useEffect, useState } from "react";
import { playClick, playSelect, setSoundEnabled, soundEnabled } from "@/lib/sound";

/** Memutar suara untuk semua klik tombol/link dan pemilihan opsi di seluruh website. */
export function SoundProvider() {
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      const el = e.target as HTMLElement | null;
      if (!el || el.closest("[data-silent]")) return;
      // Tanpa :has() agar aman di iPhone/Safari versi lama
      const label = el.closest("label");
      const isChoice = el.closest("[data-sound=select]") || (label && label.querySelector("input[type=radio], input[type=checkbox]"));
      if (isChoice) return playSelect();
      if (el.closest("button, a, summary, [role=button], [data-sound=click]")) playClick();
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);
  return null;
}

export function SoundToggle({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(soundEnabled());
    const h = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    window.addEventListener("uc-sound", h);
    return () => window.removeEventListener("uc-sound", h);
  }, []);
  return (
    <button
      type="button"
      onClick={() => setSoundEnabled(!on)}
      aria-label={on ? "Matikan suara" : "Nyalakan suara"}
      title={on ? "Suara aktif" : "Suara mati"}
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-current/15 transition hover:bg-black/5 ${className}`}
    >
      {on ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="m23 9-6 6M17 9l6 6" /></svg>
      )}
    </button>
  );
}
