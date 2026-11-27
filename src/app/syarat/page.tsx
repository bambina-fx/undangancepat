import { SiteHeader } from "@/components/site-header";
import { isLoggedIn } from "@/lib/data";
import { WhatsAppHelp } from "@/components/whatsapp-help";

export const metadata = { title: "Syarat & Ketentuan" };

export default async function SyaratPage() {
  return (
    <div>
      <SiteHeader loggedIn={await isLoggedIn()} />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-28">
        <h1 className="font-serif text-3xl">Syarat & Ketentuan</h1>
        <p className="mt-2 text-sm text-stone-500">Draf: sesuaikan sebelum website dipakai untuk berjualan.</p>
        <ol className="mt-8 list-decimal space-y-4 pl-5 text-stone-700">
          <li>Undangan aktif setelah pembayaran dikonfirmasi admin. Masa aktif: Basic 7 hari, Standar/Premium/Platinum 30 hari sejak konfirmasi.</li>
          <li>Order yang tidak dibayar dalam 24 jam dibatalkan otomatis. Draft yang tidak dibayar dihapus setelah 7 hari.</li>
          <li>Nama (untuk pernikahan: kedua mempelai dan orang tua) dikunci setelah undangan aktif. Setiap perubahan nama dikenakan biaya Rp5.000.</li>
          <li>Tanggal, jam, dan lokasi acara dapat diubah tanpa biaya selama masa aktif.</li>
          <li>Pembayaran yang sudah dikonfirmasi tidak dapat dikembalikan (refund).</li>
          <li>Dilarang menggunakan layanan untuk konten yang melanggar hukum, SARA, atau pornografi. Undangan yang melanggar dapat dinonaktifkan tanpa pengembalian dana.</li>
          <li>Foto dan data undangan dihapus otomatis 90 hari setelah masa aktif berakhir.</li>
        </ol>
      </main>
      <WhatsAppHelp />
    </div>
  );
}
