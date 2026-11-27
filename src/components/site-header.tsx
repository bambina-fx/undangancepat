import Link from "next/link";

export function SiteHeader({ loggedIn = false }: { loggedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-serif text-xl font-semibold text-brand">
          Undangan<span className="text-ink">Kita</span>
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link href="/#paket" className="hidden px-3 py-2 text-stone-600 hover:text-ink sm:block">
            Paket
          </Link>
          <Link href="/#faq" className="hidden px-3 py-2 text-stone-600 hover:text-ink sm:block">
            FAQ
          </Link>
          {loggedIn ? (
            <Link href="/dashboard" className="btn-primary">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/masuk" className="btn-outline">
                Masuk
              </Link>
              <Link href="/daftar" className="btn-primary">
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
