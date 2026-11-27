"use client";

import { useState } from "react";
import { siteUrl } from "@/lib/utils";
import type { ManagerProps } from "./manager";

export function GuestsTab({ invitation }: ManagerProps) {
  const [raw, setRaw] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const base = `${typeof window !== "undefined" ? window.location.origin : siteUrl()}/u/${invitation.slug}`;
  const names = raw
    .split("\n")
    .map((n) => n.trim())
    .filter(Boolean)
    .slice(0, 300);

  const n = invitation.data.names ?? {};
  const host = invitation.event_type === "wedding" ? `${n.groom ?? ""} & ${n.bride ?? ""}` : n.celebrant ?? n.title ?? "";

  function linkFor(name: string) {
    return `${base}?to=${encodeURIComponent(name)}`;
  }
  function messageFor(name: string) {
    return (
      `Kepada Yth.\nBapak/Ibu/Saudara/i *${name}*\n\n` +
      `Tanpa mengurangi rasa hormat, kami bermaksud mengundang Anda untuk hadir di acara kami.\n\n` +
      `Info lengkap acara:\n${linkFor(name)}\n\n` +
      `Merupakan suatu kehormatan bagi kami apabila Anda berkenan hadir.\n\nTerima kasih.\n${host}`
    );
  }
  async function copy(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="space-y-6">
      {invitation.status === "draft" && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Link baru bisa dibuka tamu setelah undangan aktif.
        </p>
      )}
      <section className="card">
        <h2 className="font-semibold">Link umum</h2>
        <div className="mt-3 flex gap-2">
          <input readOnly value={base} className="input font-mono text-xs" />
          <button onClick={() => copy("base", base)} className="btn-outline shrink-0">
            {copied === "base" ? "Tersalin" : "Salin"}
          </button>
        </div>
      </section>

      <section className="card">
        <h2 className="font-semibold">Link dengan nama tamu</h2>
        <p className="text-sm text-stone-500">Tulis satu nama per baris. Tiap tamu mendapat link dan pesan WhatsApp sendiri.</p>
        <textarea
          className="input mt-3 font-mono text-sm"
          rows={5}
          placeholder={"Pak Joko\nIbu Sari & Keluarga\nRina"}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
        />
        {names.length > 0 && (
          <ul className="mt-4 divide-y divide-stone-100">
            {names.map((name, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="text-sm font-medium">{name}</span>
                <div className="flex gap-2">
                  <button onClick={() => copy(`l${i}`, linkFor(name))} className="btn-outline px-3 py-1.5 text-xs">
                    {copied === `l${i}` ? "Tersalin" : "Salin link"}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(messageFor(name))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    Kirim WA
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
