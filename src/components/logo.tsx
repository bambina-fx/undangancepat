import Link from "next/link";

export const BRAND = "UndanganCepat";

/** Tanda merek: amplop dengan garis kecepatan (sama dengan favicon). */
export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden>
      <defs>
        <linearGradient id="uc-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b3824f" />
          <stop offset="1" stopColor="#7a5230" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="url(#uc-bg)" />
      <g stroke="#f3e2c7" strokeWidth="24" strokeLinecap="round" opacity=".75">
        <line x1="96" y1="214" x2="146" y2="214" />
        <line x1="68" y1="262" x2="146" y2="262" />
        <line x1="106" y1="310" x2="146" y2="310" />
      </g>
      <rect x="178" y="166" width="262" height="190" rx="30" fill="#fff" />
      <path d="M196 190 L309 274 L422 190" fill="none" stroke="#9a6b3f" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ href = "/", className = "" }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={32} className="shrink-0 drop-shadow-[0_3px_0_var(--color-brand-dark)] transition group-hover:-rotate-6" />
      <span className="whitespace-nowrap font-serif text-lg font-semibold tracking-tight sm:text-xl">
        Undangan<span className="italic text-brand">Cepat</span>
      </span>
    </Link>
  );
}
