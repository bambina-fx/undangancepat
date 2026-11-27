"use client";

import { motion } from "motion/react";
import { createContext, useContext } from "react";

/** Mode diam: animasi berulang dimatikan (untuk miniatur di galeri). */
export const StillContext = createContext(false);

type AnyProps = Record<string, unknown>;
function still<T extends React.ElementType>(Comp: T) {
  const C = Comp as unknown as React.ComponentType<AnyProps>;
  const Wrapped = (props: AnyProps) => {
    const isStill = useContext(StillContext);
    if (!isStill) return <C {...props} />;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { animate, transition, initial, whileTap, whileHover, ...rest } = props;
    return <C {...rest} />;
  };
  return Wrapped as unknown as T;
}

/** Pengganti motion.* yang otomatis diam di dalam StillContext. */
export const M = {
  div: still(motion.div),
  span: still(motion.span),
  svg: still(motion.svg),
  p: still(motion.p),
  button: still(motion.button),
};
import type { Ornament, TemplateDef } from "@/lib/templates/registry";

type P = TemplateDef["palette"];

const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Pola latar halus untuk badan undangan. */
export function patternFor(o: Ornament, p: P): string | undefined {
  const c = p.accent;
  switch (o) {
    case "islamic":
      return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><g fill="none" stroke="${c}" stroke-width="1" opacity=".18"><rect x="18" y="18" width="28" height="28"/><rect x="18" y="18" width="28" height="28" transform="rotate(45 32 32)"/><circle cx="32" cy="32" r="4"/></g></svg>`);
    case "javanese":
    case "batik":
      return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><g fill="none" stroke="${c}" stroke-width="1.2" opacity=".16"><ellipse cx="24" cy="12" rx="6" ry="11"/><ellipse cx="24" cy="36" rx="6" ry="11"/><ellipse cx="12" cy="24" rx="11" ry="6"/><ellipse cx="36" cy="24" rx="11" ry="6"/><circle cx="24" cy="24" r="2" fill="${c}"/></g></svg>`);
    case "damask":
    case "royal":
      return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"><g fill="none" stroke="${c}" stroke-width="1" opacity=".16"><path d="M28 6 L40 28 L28 50 L16 28 Z"/><circle cx="28" cy="28" r="5"/><circle cx="0" cy="0" r="3" fill="${c}"/><circle cx="56" cy="56" r="3" fill="${c}"/></g></svg>`);
    case "grid":
      return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path d="M40 0H0V40" fill="none" stroke="${c}" stroke-width=".6" opacity=".12"/></svg>`);
    case "balloons":
    case "princess":
    case "safari":
    case "dino":
    case "ocean":
      return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36"><circle cx="6" cy="6" r="2.2" fill="${p.accent2}" opacity=".35"/><circle cx="24" cy="24" r="2.2" fill="${c}" opacity=".25"/></svg>`);
    case "space":
      return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"><g fill="#fff"><circle cx="10" cy="14" r="1" opacity=".6"/><circle cx="60" cy="30" r="1.4" opacity=".8"/><circle cx="35" cy="70" r=".8" opacity=".5"/><circle cx="80" cy="80" r="1" opacity=".6"/></g></svg>`);
    default:
      return undefined;
  }
}

/* ---------- potongan SVG yang dipakai ulang ---------- */

function Corner({ color, className, flip = "" }: { color: string; className: string; flip?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={{ transform: flip }} fill="none" stroke={color} strokeWidth="1.4" aria-hidden>
      <path d="M4 116 V40 Q4 4 40 4 H116" />
      <path d="M14 116 V46 Q14 14 46 14 H116" opacity=".6" />
      <path d="M4 60 C30 60 44 46 44 20 C44 8 34 4 28 10 C22 16 28 26 36 22" />
      <path d="M60 4 C60 30 46 44 20 44 C8 44 4 34 10 28 C16 22 26 28 22 36" />
      <circle cx="44" cy="44" r="3" fill={color} />
    </svg>
  );
}

function FlowerCluster({ p, className, flip = "" }: { p: P; className: string; flip?: string }) {
  const petal = (cx: number, cy: number, r: number, color: string, k: number) => (
    <g key={k}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={cx} cy={cy - r} rx={r * 0.62} ry={r} fill={color} opacity=".85" transform={`rotate(${a} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.45} fill="#f3d9a4" />
    </g>
  );
  return (
    <svg viewBox="0 0 200 200" className={className} style={{ transform: flip }} aria-hidden>
      <g fill={p.accent2} opacity=".8">
        <ellipse cx="40" cy="120" rx="10" ry="34" transform="rotate(-40 40 120)" />
        <ellipse cx="120" cy="40" rx="10" ry="34" transform="rotate(50 120 40)" />
        <ellipse cx="150" cy="90" rx="8" ry="26" transform="rotate(80 150 90)" />
        <ellipse cx="90" cy="150" rx="8" ry="26" transform="rotate(10 90 150)" />
      </g>
      {petal(70, 70, 26, p.accent, 1)}
      {petal(125, 105, 18, "#e8b4a6", 2)}
      {petal(45, 150, 14, "#f0cfc4", 3)}
      {petal(150, 40, 12, "#e8b4a6", 4)}
    </svg>
  );
}

function Leaf({ color, className, rotate = 0 }: { color: string; className: string; rotate?: number }) {
  return (
    <svg viewBox="0 0 100 160" className={className} style={{ transform: `rotate(${rotate}deg)` }} aria-hidden>
      <path d="M50 158 C10 120 0 70 50 4 C100 70 90 120 50 158 Z" fill={color} />
      <path d="M50 150 V20 M50 60 L28 44 M50 85 L24 70 M50 110 L28 98 M50 60 L72 44 M50 85 L76 70 M50 110 L72 98" stroke="#ffffff" strokeOpacity=".35" strokeWidth="2.5" fill="none" />
    </svg>
  );
}

const float = (d = 0, dist = 12, dur = 5) => ({
  animate: { y: [0, -dist, 0] },
  transition: { duration: dur, delay: d, repeat: Infinity, ease: "easeInOut" as const },
});

/* ---------- dekorasi cover ---------- */

export function CoverDecor({ t }: { t: TemplateDef }) {
  const p = t.palette;
  const gold = p.accent;
  switch (t.ornament) {
    case "islamic":
      return (
        <div className="pointer-events-none absolute inset-0">
          {[18, 82].map((x, i) => (
            <M.svg key={x} {...float(i * 0.8, 8, 6)} viewBox="0 0 40 140" className="absolute top-0 h-36 w-10" style={{ left: `${x}%`, translateX: "-50%" }} aria-hidden>
              <line x1="20" y1="0" x2="20" y2="70" stroke={p.accent2} strokeWidth="1" />
              <path d="M20 70 L34 84 L34 112 L20 126 L6 112 L6 84 Z" fill="none" stroke={p.accent2} strokeWidth="1.5" />
              <path d="M20 78 L28 88 L28 108 L20 118 L12 108 L12 88 Z" fill={p.accent2} opacity=".35" />
            </M.svg>
          ))}
        </div>
      );
    case "javanese":
      return (
        <div className="pointer-events-none absolute inset-0">
          <svg viewBox="0 0 200 260" className="absolute left-1/2 top-6 h-28 w-24 -translate-x-1/2 opacity-80" aria-hidden>
            <path d="M100 4 C60 60 20 120 30 200 C50 240 150 240 170 200 C180 120 140 60 100 4 Z" fill="none" stroke={p.accent2} strokeWidth="3" />
            <path d="M100 40 C75 85 50 130 58 190 M100 40 C125 85 150 130 142 190 M100 40 V230" fill="none" stroke={p.accent2} strokeWidth="1.5" opacity=".7" />
            <circle cx="100" cy="150" r="14" fill="none" stroke={p.accent2} strokeWidth="2" />
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-10 opacity-60" style={{ backgroundImage: patternFor("javanese", { ...p, accent: p.accent2 }) }} />
        </div>
      );
    case "gold":
    case "royal":
    case "champagne":
    case "classic":
    case "damask": {
      const c = t.ornament === "classic" ? p.accent2 : gold;
      return (
        <div className="pointer-events-none absolute inset-4">
          <Corner color={c} className="absolute left-0 top-0 h-24 w-24" />
          <Corner color={c} className="absolute right-0 top-0 h-24 w-24" flip="scaleX(-1)" />
          <Corner color={c} className="absolute bottom-0 left-0 h-24 w-24" flip="scaleY(-1)" />
          <Corner color={c} className="absolute bottom-0 right-0 h-24 w-24" flip="scale(-1,-1)" />
          {t.ornament === "gold" && (
            <M.div
              className="absolute inset-0"
              animate={{ opacity: [0.15, 0.4, 0.15] }}
              transition={{ duration: 4, repeat: Infinity }}
              style={{ background: `radial-gradient(circle at 50% 30%, ${gold}33, transparent 60%)` }}
            />
          )}
        </div>
      );
    }
    case "floral":
      return (
        <div className="pointer-events-none absolute inset-0">
          <FlowerCluster p={p} className="absolute -left-6 -top-6 h-44 w-44" />
          <FlowerCluster p={p} className="absolute -bottom-6 -right-6 h-48 w-48" flip="rotate(180deg)" />
        </div>
      );
    case "leaves":
      return (
        <div className="pointer-events-none absolute inset-0">
          <Leaf color={p.accent2} className="absolute -left-4 top-6 h-32 w-20 opacity-70" rotate={-35} />
          <Leaf color={p.accent} className="absolute -left-2 top-24 h-24 w-14 opacity-50" rotate={-70} />
          <Leaf color={p.accent2} className="absolute -right-4 bottom-10 h-32 w-20 opacity-70" rotate={150} />
        </div>
      );
    case "marble":
      return (
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-40" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
          <path d="M-5 20 C20 25 30 10 55 18 S90 30 105 22" stroke="#bdbdb6" strokeWidth=".3" fill="none" />
          <path d="M-5 60 C15 55 35 70 60 62 S90 50 105 58" stroke="#c8c8c1" strokeWidth=".25" fill="none" />
          <path d="M20 -5 C25 20 15 40 30 60 S40 90 35 105" stroke={p.accent} strokeWidth=".2" fill="none" opacity=".6" />
        </svg>
      );
    case "balloons":
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { x: "8%", c: "#ff6b8b", d: 0, s: 1 },
            { x: "22%", c: "#ffc93c", d: 1, s: 0.8 },
            { x: "72%", c: "#4fc3f7", d: 0.5, s: 1.1 },
            { x: "86%", c: "#9b7bff", d: 1.5, s: 0.85 },
            { x: "60%", c: "#6dd47e", d: 2, s: 0.7 },
          ].map((b, i) => (
            <M.svg key={i} {...float(b.d, 18, 4 + i)} viewBox="0 0 40 90" className="absolute" style={{ left: b.x, top: `${8 + (i % 3) * 8}%`, width: 46 * b.s, height: 104 * b.s }} aria-hidden>
              <ellipse cx="20" cy="22" rx="17" ry="21" fill={b.c} />
              <ellipse cx="13" cy="14" rx="4" ry="6" fill="#fff" opacity=".45" />
              <path d="M17 43 L23 43 L20 47 Z" fill={b.c} />
              <path d="M20 47 C14 60 26 70 20 88" stroke="#9a9a9a" strokeWidth="1" fill="none" />
            </M.svg>
          ))}
        </div>
      );
    case "dino":
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <M.svg {...float(0, 6, 3)} viewBox="0 0 220 140" className="absolute -right-4 bottom-2 h-36 w-56" aria-hidden>
            <path d="M20 120 C20 80 60 60 100 70 C120 40 150 20 175 30 C195 38 200 60 185 66 C172 70 160 62 150 70 C160 90 150 120 130 120 L125 100 L110 120 L100 120 L98 100 L70 105 L60 120 Z" fill={p.accent} />
            <circle cx="182" cy="44" r="4" fill="#fff" />
            <circle cx="183" cy="44" r="2" fill="#24401d" />
            {[70, 90, 110, 130].map((x, i) => (
              <path key={x} d={`M${x} ${72 - i * 4} l8 -14 l8 14 z`} fill={p.accent2} />
            ))}
          </M.svg>
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 20 20" className="absolute h-5 w-5 opacity-30" style={{ left: `${10 + i * 12}%`, bottom: `${18 + (i % 2) * 6}%`, transform: "rotate(-20deg)" }} aria-hidden>
              <ellipse cx="10" cy="13" rx="5" ry="6" fill={p.accent} />
              <circle cx="4" cy="5" r="2" fill={p.accent} />
              <circle cx="10" cy="3" r="2" fill={p.accent} />
              <circle cx="16" cy="5" r="2" fill={p.accent} />
            </svg>
          ))}
        </div>
      );
    case "space":
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 18 }).map((_, i) => (
            <M.span
              key={i}
              className="absolute rounded-full bg-white"
              style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: 2 + (i % 3), height: 2 + (i % 3) }}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 2 + (i % 4), repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
          <M.svg {...float(0, 10, 7)} viewBox="0 0 120 80" className="absolute -left-6 top-10 h-24 w-36" aria-hidden>
            <circle cx="60" cy="40" r="24" fill={p.accent2} />
            <ellipse cx="60" cy="40" rx="52" ry="11" fill="none" stroke={p.accent} strokeWidth="4" transform="rotate(-15 60 40)" />
          </M.svg>
          <M.svg animate={{ x: [0, 14, 0], y: [0, -14, 0], rotate: [35, 40, 35] }} transition={{ duration: 4, repeat: Infinity }} viewBox="0 0 40 90" className="absolute bottom-16 right-6 h-24 w-12" aria-hidden>
            <path d="M20 2 C34 18 34 50 30 62 H10 C6 50 6 18 20 2 Z" fill="#f4f6ff" />
            <circle cx="20" cy="30" r="6" fill={p.accent2} stroke={p.bg} strokeWidth="2" />
            <path d="M10 52 L2 70 L10 64 Z M30 52 L38 70 L30 64 Z" fill={p.accent} />
            <path d="M12 64 Q20 90 28 64 Z" fill="#ff8a3d" />
          </M.svg>
        </div>
      );
    case "princess":
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <M.svg {...float(0, 6, 4)} viewBox="0 0 120 80" className="absolute left-1/2 top-8 h-16 w-24 -translate-x-1/2" aria-hidden>
            <path d="M10 70 L4 20 L32 44 L60 8 L88 44 L116 20 L110 70 Z" fill={p.accent2} />
            <rect x="10" y="66" width="100" height="10" rx="3" fill={p.accent} />
            {[4, 60, 116].map((x) => (
              <circle key={x} cx={x} cy={x === 60 ? 8 : 20} r="6" fill="#ffd86b" />
            ))}
          </M.svg>
          {Array.from({ length: 10 }).map((_, i) => (
            <M.svg
              key={i}
              viewBox="0 0 20 20"
              className="absolute h-4 w-4"
              style={{ left: `${(i * 29) % 95}%`, top: `${(i * 41) % 90}%` }}
              animate={{ scale: [0.4, 1, 0.4], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.3 }}
              aria-hidden
            >
              <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill={i % 2 ? p.accent : "#ffd86b"} />
            </M.svg>
          ))}
        </div>
      );
    case "safari":
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <Leaf color={p.accent2} className="absolute -left-6 -top-4 h-40 w-24" rotate={-30} />
          <Leaf color="#5c9a5f" className="absolute left-8 -top-8 h-32 w-20" rotate={10} />
          <Leaf color={p.accent2} className="absolute -bottom-6 -right-4 h-44 w-28" rotate={160} />
          <Leaf color="#5c9a5f" className="absolute -bottom-2 right-16 h-32 w-20" rotate={200} />
          {[0, 1, 2].map((i) => (
            <svg key={i} viewBox="0 0 20 20" className="absolute h-6 w-6 opacity-40" style={{ left: `${20 + i * 22}%`, bottom: `${12 + (i % 2) * 8}%` }} aria-hidden>
              <ellipse cx="10" cy="13" rx="5" ry="5" fill={p.accent} />
              <circle cx="4" cy="6" r="2.2" fill={p.accent} />
              <circle cx="10" cy="3.5" r="2.2" fill={p.accent} />
              <circle cx="16" cy="6" r="2.2" fill={p.accent} />
            </svg>
          ))}
        </div>
      );
    case "ocean":
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <M.span
              key={i}
              className="absolute rounded-full border-2 border-white/80 bg-white/20"
              style={{ left: `${(i * 31) % 95}%`, width: 8 + (i % 4) * 6, height: 8 + (i % 4) * 6 }}
              initial={{ bottom: "-10%" }}
              animate={{ bottom: "110%" }}
              transition={{ duration: 7 + (i % 5), repeat: Infinity, delay: i * 0.6, ease: "linear" }}
            />
          ))}
          {[
            { c: p.accent2, top: "22%", d: 0, dir: 1 },
            { c: "#ffd166", top: "70%", d: 2, dir: -1 },
          ].map((f, i) => (
            <M.svg
              key={i}
              viewBox="0 0 60 36"
              className="absolute h-10 w-16"
              style={{ top: f.top, scaleX: f.dir }}
              initial={{ left: f.dir > 0 ? "-20%" : "110%" }}
              animate={{ left: f.dir > 0 ? "110%" : "-20%" }}
              transition={{ duration: 12, repeat: Infinity, delay: f.d, ease: "linear" }}
              aria-hidden
            >
              <path d="M6 18 C14 4 38 4 46 18 C38 32 14 32 6 18 Z" fill={f.c} />
              <path d="M44 18 L58 6 L58 30 Z" fill={f.c} />
              <circle cx="16" cy="15" r="2.5" fill="#123a52" />
            </M.svg>
          ))}
        </div>
      );
    case "batik":
      return (
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 opacity-70" style={{ backgroundImage: patternFor("batik", { ...p, accent: p.accent2 }) }} />
        </div>
      );
    case "sunset":
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <M.div
            className="absolute left-1/2 top-[18%] h-40 w-40 -translate-x-1/2 rounded-full"
            style={{ background: "radial-gradient(circle,#fff3d6,#ffc98b 60%,transparent 70%)" }}
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 6, repeat: Infinity }}
          />
          <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full" aria-hidden>
            <path d="M0 80 C80 40 160 60 220 70 C300 84 340 50 400 60 V120 H0 Z" fill="#e8a27c" opacity=".5" />
            <path d="M0 100 C90 70 200 100 260 90 C320 80 360 96 400 90 V120 H0 Z" fill="#c9785a" opacity=".55" />
          </svg>
        </div>
      );
    case "grid":
      return <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: patternFor("grid", { ...p, accent: "#ffffff" }) }} />;
    case "lines":
      return (
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-8 top-10 h-px bg-current opacity-30" />
          <div className="absolute inset-x-8 bottom-10 h-px bg-current opacity-30" />
        </div>
      );
    default:
      return null;
  }
}

/* ---------- pemisah antar bagian ---------- */

export function Divider({ t }: { t: TemplateDef }) {
  const c = t.palette.accent;
  const kids = t.eventType === "birthday";
  if (t.ornament === "lines" || t.ornament === "grid") {
    return <div className="mx-auto my-2 h-px w-16" style={{ background: c, opacity: 0.4 }} />;
  }
  if (kids) {
    return (
      <svg viewBox="0 0 120 16" className="mx-auto my-2 h-4 w-28" aria-hidden>
        <path d="M0 8 Q10 0 20 8 T40 8 T60 8 T80 8 T100 8 T120 8" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (t.ornament === "islamic") {
    return (
      <svg viewBox="0 0 160 24" className="mx-auto my-2 h-6 w-40" aria-hidden>
        <line x1="0" y1="12" x2="62" y2="12" stroke={c} strokeWidth="1" />
        <line x1="98" y1="12" x2="160" y2="12" stroke={c} strokeWidth="1" />
        <g transform="translate(80 12)" fill="none" stroke={c} strokeWidth="1.2">
          <rect x="-8" y="-8" width="16" height="16" />
          <rect x="-8" y="-8" width="16" height="16" transform="rotate(45)" />
        </g>
      </svg>
    );
  }
  if (t.ornament === "floral" || t.ornament === "leaves" || t.ornament === "sunset") {
    return (
      <svg viewBox="0 0 160 24" className="mx-auto my-2 h-6 w-40" aria-hidden>
        <line x1="0" y1="12" x2="60" y2="12" stroke={c} strokeWidth="1" opacity=".6" />
        <line x1="100" y1="12" x2="160" y2="12" stroke={c} strokeWidth="1" opacity=".6" />
        <ellipse cx="72" cy="12" rx="9" ry="4" fill={t.palette.accent2} transform="rotate(-25 72 12)" />
        <ellipse cx="88" cy="12" rx="9" ry="4" fill={t.palette.accent2} transform="rotate(25 88 12)" />
        <circle cx="80" cy="12" r="4" fill={c} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 24" className="mx-auto my-2 h-6 w-40" aria-hidden>
      <line x1="0" y1="12" x2="64" y2="12" stroke={c} strokeWidth="1" />
      <line x1="96" y1="12" x2="160" y2="12" stroke={c} strokeWidth="1" />
      <path d="M80 2 L90 12 L80 22 L70 12 Z" fill="none" stroke={c} strokeWidth="1.2" />
      <circle cx="80" cy="12" r="2.5" fill={c} />
    </svg>
  );
}
