"use client";

// Suara UI dibuat langsung dengan Web Audio (tanpa file audio), jadi ringan.
let ctx: AudioContext | null = null;
const KEY = "uc-sound";

export function soundEnabled() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new CustomEvent("uc-sound", { detail: on }));
}

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, duration: number, volume: number, type: OscillatorType = "sine") {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

/** Klik tombol: "tok" pendek dan lembut. */
export function playClick() {
  if (!soundEnabled()) return;
  tone(520, 0, 0.07, 0.08, "triangle");
}

/** Memilih opsi (paket, template, lagu): dua nada naik. */
export function playSelect() {
  if (!soundEnabled()) return;
  tone(660, 0, 0.12, 0.07);
  tone(990, 0.07, 0.16, 0.06);
}

/** Hover kartu: sangat pelan. */
export function playHover() {
  if (!soundEnabled()) return;
  tone(880, 0, 0.04, 0.02);
}
