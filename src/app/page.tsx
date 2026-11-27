import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { EVENT_TYPES, PACKAGE_FEATURES } from "@/lib/constants";
import { getPackages } from "@/lib/data";
import { rupiah } from "@/lib/utils";

const FEATURES = [
  { title: "Nama tamu di link", desc: "Setiap tamu disapa dengan namanya sendiri saat membuka undangan." },
  { title: "RSVP & ucapan", desc: "Tamu konfirmasi kehadiran dan kirim doa langsung dari undangan." },
  { title: "Musik latar", desc: "Pilih lagu dari library kami: romantis, islami, instrumental, dan lainnya." },
  { title: "Countdown & maps", desc: "Hitung mundur ke hari acara dan petunjuk arah lewat Google Maps." },
  { title: "Galeri foto", desc: "Tampilkan momen terbaik Anda (paket Standar ke atas)." },
  { title: "QR Code check-in", desc: "Tamu menunjukkan QR, panitia scan di lokasi (Premium & Platinum)." },
];

const STEPS = [
  "Daftar akun dan pilih jenis acara, template, serta paket.",
  "Isi data undangan, lalu lihat preview-nya.",
  "Klik Bayar via WhatsApp dan transfer sesuai nominal.",
  "Setelah dikonfirmasi admin, undangan aktif dan siap dibagikan.",
];

const FAQ = [
  {
    q: "Berapa lama undangan aktif?",
    a: "Basic aktif 1 minggu, paket Standar, Premium, dan Platinum aktif 1 bulan sejak pembayaran dikonfirmasi. Masa aktif bisa diperpanjang.",
  },
  {
    q: "Apakah nama bisa diubah setelah aktif?",
    a: "Nama (untuk pernikahan: mempelai dan orang tua) dikunci setelah undangan aktif. Perubahan dikenakan biaya Rp5.000 per revisi. Tanggal, jam, dan lokasi tetap bisa diubah gratis.",
  },
  {
    q: "Kapan saya bisa mengunggah foto?",
    a: "Foto bisa diunggah setelah pembayaran dikonfirmasi. Sebelumnya, preview menampilkan foto contoh.",
  },
  {
    q: "Bagaimana cara membayar?",
    a: "Saat ini pembayaran melalui transfer bank. Klik Bayar via WhatsApp, transfer sesuai nominal (termasuk kode unik), lalu kirim bukti transfer.",
  },
];

export default async function Home() {
  const packages = await getPackages();

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero */}
      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-brand">Undangan Digital</p>
          <h1 className="mx-auto max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
            Undangan elegan untuk setiap momen berharga
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-stone-600">
            Pernikahan, ulang tahun, acara keluarga, hingga meeting bisnis. Siap dibagikan lewat WhatsApp dalam hitungan menit.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/daftar" className="btn-primary px-6 py-3 text-base">
              Buat Undangan
            </Link>
            <Link href="#paket" className="btn-outline px-6 py-3 text-base">
              Lihat Paket
            </Link>
          </div>
          <p className="mt-4 text-sm text-stone-500">Mulai dari {rupiah(packages[0]?.price ?? 15000)}</p>
        </div>
      </section>

      {/* Jenis acara */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center font-serif text-3xl">Untuk berbagai acara</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {EVENT_TYPES.map((e) => (
            <div key={e.value} className="card text-center">
              <p className="font-medium">{e.label}</p>
              <p className="mt-1 text-xs text-stone-500">{e.available ? "Tersedia" : "Segera hadir"}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Fitur */}
      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center font-serif text-3xl">Fitur lengkap</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card">
                <p className="font-semibold">{f.title}</p>
                <p className="mt-1 text-sm text-stone-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Paket */}
      <section id="paket" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <h2 className="text-center font-serif text-3xl">Pilih paket</h2>
        <p className="mt-2 text-center text-stone-600">Bayar sekali, tanpa biaya bulanan.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {packages.map((p) => {
            const highlight = p.code === "premium";
            return (
              <div
                key={p.code}
                className={`card flex flex-col ${highlight ? "border-brand ring-2 ring-brand/20" : ""}`}
              >
                {highlight && (
                  <span className="mb-2 self-start rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">
                    Paling populer
                  </span>
                )}
                <p className="text-lg font-semibold">{p.name}</p>
                <p className="mt-1 font-serif text-3xl">{rupiah(p.price)}</p>
                <ul className="mt-4 flex-1 space-y-2 text-sm">
                  {PACKAGE_FEATURES.map((f) => {
                    const v = f.values[p.code];
                    if (v === "—") return null;
                    return (
                      <li key={f.label} className="flex gap-2">
                        <span className="text-brand">✓</span>
                        <span>
                          {f.label}
                          {v !== "✓" && <span className="text-stone-500">: {v}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <Link href={`/daftar?paket=${p.code}`} className={`mt-6 ${highlight ? "btn-primary" : "btn-outline"}`}>
                  Pilih {p.name}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cara pesan */}
      <section className="bg-cream">
        <div className="mx-auto max-w-3xl px-4 py-16">
          <h2 className="text-center font-serif text-3xl">Cara pesan</h2>
          <ol className="mt-8 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s} className="card flex items-start gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-white">
                  {i + 1}
                </span>
                <span className="pt-1">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-16">
        <h2 className="text-center font-serif text-3xl">Pertanyaan umum</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="card group">
              <summary className="cursor-pointer list-none font-medium">
                {f.q}
                <span className="float-right text-stone-400 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm text-stone-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-stone-200">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-8 text-sm text-stone-500">
          <p>© {new Date().getFullYear()} UndanganKita</p>
          <div className="flex gap-4">
            <Link href="/syarat">Syarat & Ketentuan</Link>
            <Link href="/privasi">Kebijakan Privasi</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
