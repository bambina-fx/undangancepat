-- =========================================================
-- 0002: 23 template baru (pernikahan, ulang tahun anak, keluarga, bisnis)
-- Jalankan di Supabase SQL Editor setelah 0001_init.sql.
-- =========================================================

-- Template lama (tahap awal) disembunyikan dari pilihan
update public.templates set is_active = false where slug in ('klasik', 'modern', 'botani');

insert into public.templates (slug, name, event_type, min_tier, sort) values
  ('islami-sage', 'Islami Sage', 'wedding', 1, 1),
  ('jawa-keraton', 'Jawa Keraton', 'wedding', 1, 2),
  ('modern-mono', 'Modern Mono', 'wedding', 1, 3),
  ('mewah-gelap', 'Mewah Gelap', 'wedding', 1, 4),
  ('rustic-bunga', 'Rustic Bunga', 'wedding', 1, 5),
  ('champagne-elegan', 'Champagne Elegan', 'wedding', 3, 6),
  ('royal-navy', 'Royal Navy', 'wedding', 3, 7),
  ('marmer-putih', 'Marmer Putih', 'wedding', 3, 8),
  ('balon-ceria', 'Balon Ceria', 'birthday', 1, 9),
  ('dunia-dino', 'Dunia Dino', 'birthday', 1, 10),
  ('petualangan-angkasa', 'Petualangan Angkasa', 'birthday', 1, 11),
  ('putri-istana', 'Putri Istana', 'birthday', 1, 12),
  ('safari-hutan', 'Safari Hutan', 'birthday', 1, 13),
  ('bawah-laut', 'Bawah Laut', 'birthday', 1, 14),
  ('kehangatan-keluarga', 'Kehangatan Keluarga', 'family', 1, 15),
  ('emas-mewah', 'Emas Mewah', 'family', 1, 16),
  ('klasik-mewah', 'Klasik Mewah', 'family', 1, 17),
  ('batik-nusantara', 'Batik Nusantara', 'family', 1, 18),
  ('taman-sore', 'Taman Sore', 'family', 1, 19),
  ('executive-navy', 'Executive Navy', 'business', 1, 20),
  ('monochrome-pro', 'Monochrome Pro', 'business', 1, 21),
  ('slate-minimal', 'Slate Minimal', 'business', 1, 22),
  ('gala-malam', 'Gala Malam', 'business', 1, 23)
on conflict (slug) do update
  set name = excluded.name, event_type = excluded.event_type, min_tier = excluded.min_tier,
      sort = excluded.sort, is_active = true;
