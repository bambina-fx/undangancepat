import { SiteHeader } from "@/components/site-header";
import { isLoggedIn } from "@/lib/data";
import { WhatsAppHelp } from "@/components/whatsapp-help";

export const metadata = { title: "Kebijakan Privasi" };

export default async function PrivasiPage() {
  return (
    <div>
      <SiteHeader loggedIn={await isLoggedIn()} />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-28">
        <h1 className="font-serif text-3xl">Kebijakan Privasi</h1>
        <p className="mt-2 text-sm text-stone-500">Draf: sesuaikan sebelum website dipakai untuk berjualan (UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi).</p>
        <div className="mt-8 space-y-4 text-stone-700">
          <p><b>Data yang kami simpan:</b> nama, email, dan nomor WhatsApp pemilik akun; isi undangan; foto yang diunggah; nama tamu yang mengisi RSVP dan ucapan; bukti transfer.</p>
          <p><b>Penggunaan:</b> data hanya dipakai untuk menampilkan undangan, memproses pembayaran, dan menghubungi Anda terkait order.</p>
          <p><b>Akses:</b> undangan hanya bisa dibuka lewat link, tidak diindeks mesin pencari. Bukti transfer hanya bisa dilihat oleh Anda dan admin.</p>
          <p><b>Penyimpanan:</b> data undangan dihapus otomatis 90 hari setelah masa aktif berakhir. Anda dapat meminta penghapusan akun kapan saja melalui WhatsApp admin.</p>
          <p><b>Keamanan:</b> password disimpan dalam bentuk hash dan tidak bisa dilihat siapa pun, termasuk admin.</p>
        </div>
      </main>
      <WhatsAppHelp />
    </div>
  );
}
