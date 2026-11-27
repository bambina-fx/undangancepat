"use client";

import { useEffect } from "react";

const KEY = "uc-auto-reload";

/** File lama hilang setelah deploy baru, cukup muat ulang halaman. */
function isStaleBundle(error: Error) {
  return /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
    `${error.name} ${error.message}`,
  );
}

export function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
    if (!isStaleBundle(error)) return;
    try {
      // Muat ulang otomatis sekali saja, supaya tidak berputar terus
      if (sessionStorage.getItem(KEY) !== "1") {
        sessionStorage.setItem(KEY, "1");
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  }, [error]);

  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#faf6f0] px-6 text-center">
      <p className="text-4xl">😕</p>
      <h1 className="mt-4 font-serif text-2xl">Ups, halaman gagal dimuat</h1>
      <p className="mt-2 max-w-sm text-sm text-stone-600">
        Biasanya karena koneksi atau website baru saja diperbarui. Silakan muat ulang halaman.
      </p>
      <div className="mt-6 flex gap-3">
        <button
          onClick={() => {
            try {
              sessionStorage.removeItem(KEY);
            } catch {}
            window.location.reload();
          }}
          className="rounded-xl bg-[#9a6b3f] px-5 py-2.5 text-sm font-medium text-white"
        >
          Muat ulang
        </button>
        <button onClick={reset} className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium">
          Coba lagi
        </button>
      </div>
      {error.digest && <p className="mt-6 text-xs text-stone-400">Kode: {error.digest}</p>}
    </main>
  );
}
