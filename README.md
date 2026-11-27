# UndanganKita — Website Undangan Digital (Fase 1)

Next.js 15 + TypeScript + Tailwind + Supabase. Spesifikasi lengkap ada di dokumen "Spesifikasi Website Undangan Digital".

## Yang sudah ada di Fase 1

- Landing page dengan paket & harga, FAQ, syarat & privasi
- Daftar / masuk / lupa password / verifikasi email / login Google (opsional)
- Dashboard client: buat undangan (pernikahan), editor, preview, tautan per nama tamu + kirim WA, RSVP (ekspor CSV), kelola ucapan (sembunyikan / hapus)
- Pemberitahuan & penguncian nama (mempelai + orang tua), revisi berbayar
- Library lagu dengan preview, aturan lagu per paket dan batas ganti lagu
- Pembayaran manual: order + kode unik, tombol WA ke admin, upload bukti, batal otomatis 24 jam
- Foto baru bisa diunggah setelah lunas (dikompres ke WebP di browser)
- Halaman undangan untuk tamu: cover "Kepada Yth.", musik, countdown WIB/WITA/WIT, Google Maps, simpan ke kalender, galeri, RSVP, ucapan, `noindex`
- Panel admin: konfirmasi / tolak order, lihat bukti, undangan, library lagu, paket & harga, pengaturan (WA admin, rekening, biaya revisi, perpanjangan)
- Keamanan di database: Row Level Security + trigger (client tidak bisa mengaktifkan sendiri, mengubah harga, membuka nama terkunci, memakai template/lagu di atas paketnya)

## Cara menjalankan

### 1. Buat project Supabase

1. Daftar di https://supabase.com, buat project baru (region Singapore).
2. Buka **SQL Editor**, paste seluruh isi `supabase/migrations/0001_init.sql`, klik **Run**.
3. **Authentication → URL Configuration**: isi Site URL `http://localhost:3000` dan tambahkan Redirect URL `http://localhost:3000/auth/callback`. Nanti tambahkan juga alamat Vercel Anda.
4. (Opsional) **Authentication → Providers → Google** untuk login Google.
5. (Disarankan) **Authentication → Attack Protection**: aktifkan captcha (Cloudflare Turnstile) dan leaked password protection.

### 2. Isi environment

```bash
cp .env.example .env.local
```

Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari **Project Settings → API**.

### 3. Jalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

### 4. Jadikan akun Anda admin

Daftar lewat website, verifikasi email, lalu jalankan di SQL Editor:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'email-anda@contoh.com');
```

Lalu buka `/admin` → **Pengaturan**: isi nomor WA admin dan rekening tujuan. Tambahkan lagu di **Library Lagu**.

### 5. Pembersihan otomatis (opsional, disarankan)

Aktifkan ekstensi `pg_cron` di **Database → Extensions**, lalu jalankan:

```sql
select cron.schedule('cleanup-harian', '0 3 * * *',
  $$select public.cleanup_old_data(); select public.cancel_stale_orders();$$);
```

## Deploy ke Vercel (uji coba)

1. Push repo ke GitHub, import di https://vercel.com/new.
2. Isi 3 environment variable yang sama, `NEXT_PUBLIC_SITE_URL` = alamat Vercel Anda.
3. Tambahkan `https://<alamat-anda>.vercel.app/auth/callback` ke Redirect URL di Supabase.

Catatan: paket gratis Vercel (Hobby) hanya untuk non-komersial. Saat mulai berjualan, pakai Vercel Pro atau Cloudflare.

## Belum ada (Fase 2+)

- 2FA wajib untuk admin (Supabase MFA)
- Jenis acara Ulang Tahun, Meet Keluarga, Meet Bisnis
- QR Code check-in + scanner, import tamu dari Excel, amplop digital, live streaming
- Notifikasi email, payment gateway, kode promo
