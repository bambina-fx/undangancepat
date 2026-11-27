"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { waLink } from "@/lib/utils";

const QUESTIONS = [
  { label: "Cara membuat undangan", text: "Halo Admin UndanganCepat, saya ingin bertanya cara membuat undangan." },
  { label: "Paket mana yang cocok?", text: "Halo Admin UndanganCepat, saya bingung memilih paket. Bisa dibantu?" },
  { label: "Cara pembayaran", text: "Halo Admin UndanganCepat, saya ingin bertanya tentang cara pembayaran." },
  { label: "Revisi / ganti nama", text: "Halo Admin UndanganCepat, saya ingin bertanya tentang revisi nama undangan." },
  { label: "Pertanyaan lain", text: "Halo Admin UndanganCepat, saya punya pertanyaan." },
];

const SEEN_KEY = "uc-wa-bubble";

export function WhatsAppHelpWidget({ phone, raised = false }: { phone: string; raised?: boolean }) {
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [custom, setCustom] = useState("");

  // Sapaan kecil muncul sekali per sesi setelah 6 detik
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    if (seen) return;
    const id = setTimeout(() => setBubble(true), 6000);
    return () => clearTimeout(id);
  }, []);

  function dismissBubble() {
    setBubble(false);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
  }

  function toggle() {
    dismissBubble();
    setOpen((o) => !o);
  }

  if (!phone) return null;

  return (
    <div className={`fixed right-4 z-[60] flex flex-col items-end gap-3 sm:right-6 ${raised ? "bottom-24" : "bottom-5 sm:bottom-6"}`}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", bounce: 0.25, duration: 0.4 }}
            className="w-[min(340px,calc(100vw-2rem))] origin-bottom-right overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
            role="dialog"
            aria-label="Bantuan via WhatsApp"
          >
            <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3.5 text-white">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <WaIcon className="h-5 w-5" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#25d366] ring-2 ring-[#075e54]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Admin UndanganCepat</p>
                <p className="text-xs text-white/75">Biasanya membalas dalam beberapa menit</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Tutup" className="rounded-full p-1 text-white/80 hover:bg-white/10">
                ✕
              </button>
            </div>

            <div className="bg-[#ece5dd] px-4 py-4">
              <div className="max-w-[85%] rounded-xl rounded-tl-none bg-white px-3.5 py-2.5 text-sm shadow-sm">
                Halo! 👋 Ada yang belum dimengerti? Pilih pertanyaan di bawah atau tulis sendiri, kami bantu via WhatsApp.
              </div>
            </div>

            <div className="space-y-2 p-4">
              {QUESTIONS.map((q) => (
                <a
                  key={q.label}
                  href={waLink(phone, q.text)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm transition hover:-translate-y-0.5 hover:border-[#25d366] hover:shadow-md active:scale-[0.98]"
                >
                  {q.label}
                  <span className="text-[#25d366]">→</span>
                </a>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = custom.trim();
                  if (!text) return;
                  window.open(waLink(phone, `Halo Admin UndanganCepat, ${text}`), "_blank", "noopener");
                  setCustom("");
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  maxLength={300}
                  placeholder="Tulis pertanyaan..."
                  className="min-w-0 flex-1 rounded-full border border-stone-300 px-4 py-2 text-sm outline-none focus:border-[#25d366]"
                />
                <button type="submit" aria-label="Kirim ke WhatsApp" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25d366] text-white">
                  ➤
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-3">
        <AnimatePresence>
          {bubble && !open && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="relative hidden rounded-2xl bg-white px-4 py-2.5 text-sm shadow-xl ring-1 ring-black/5 sm:block"
            >
              <button onClick={dismissBubble} aria-label="Tutup" className="absolute -left-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-stone-200 text-[10px]">
                ✕
              </button>
              <button onClick={toggle} className="text-left">
                Ada pertanyaan? <b>Chat kami</b> 👋
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={toggle}
          aria-label={open ? "Tutup bantuan WhatsApp" : "Buka bantuan WhatsApp"}
          aria-expanded={open}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_6px_20px_rgba(37,211,102,.45)]"
        >
          {!open && <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-30" />}
          <motion.span key={open ? "x" : "wa"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} className="relative">
            {open ? <span className="text-xl">✕</span> : <WaIcon className="h-7 w-7" />}
          </motion.span>
        </motion.button>
      </div>
    </div>
  );
}

function WaIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}
