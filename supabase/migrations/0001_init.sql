-- =========================================================
-- Undangan Digital — skema awal (Fase 1)
-- Jalankan di Supabase: SQL Editor → paste file ini → Run.
-- =========================================================

create extension if not exists pgcrypto;

-- ---------- PROFIL & PERAN ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  whatsapp text not null default '',
  role text not null default 'client' check (role in ('client', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Perubahan dari SQL Editor / server (bukan dari website) dianggap tepercaya.
-- Request dari website selalu berjalan sebagai role "anon" atau "authenticated".
create or replace function public.is_privileged()
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.is_admin()
      or coalesce(nullif(current_setting('role', true), ''), 'none') not in ('anon', 'authenticated');
$$;

-- Buat profil otomatis saat user daftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, whatsapp)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'whatsapp', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- User biasa tidak boleh mengubah perannya sendiri
create or replace function public.profiles_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_privileged() then
    new.role := old.role;
    new.id := old.id;
  end if;
  return new;
end;
$$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.profiles_guard();

-- ---------- PAKET ----------
-- tier: 1 basic, 2 standar, 3 premium, 4 platinum
create table public.packages (
  code text primary key,
  name text not null,
  tier int not null unique,
  price int not null,
  active_days int not null,
  max_photos int,                 -- null = tanpa batas, 0 = tidak boleh foto
  song_change_limit int,          -- null = bebas, 0 = tanpa musik
  features jsonb not null default '{}'::jsonb,
  sort int not null default 0
);

insert into public.packages (code, name, tier, price, active_days, max_photos, song_change_limit, features, sort) values
  ('basic',    'Basic',    1, 15000,  7,  0,    0, '{"rsvp":false,"wishes":false,"music":false,"watermark":true}', 1),
  ('standar',  'Standar',  2, 25000, 30,  5,    1, '{"rsvp":true,"wishes":true,"music":true,"watermark":true}', 2),
  ('premium',  'Premium',  3, 35000, 30, 20,    3, '{"rsvp":true,"wishes":true,"music":true,"watermark":false,"gift":true,"qr":true,"stream":true}', 3),
  ('platinum', 'Platinum', 4, 49000, 30, null, null, '{"rsvp":true,"wishes":true,"music":true,"watermark":false,"gift":true,"qr":true,"stream":true,"custom_slug":true}', 4);

-- ---------- TEMPLATE ----------
create table public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,           -- dipetakan ke komponen tema di kode
  name text not null,
  event_type text not null check (event_type in ('wedding', 'birthday', 'family', 'business')),
  min_tier int not null default 1,
  preview_url text,
  is_active boolean not null default true,
  sort int not null default 0
);

insert into public.templates (slug, name, event_type, min_tier, sort) values
  ('klasik', 'Klasik Emas', 'wedding', 1, 1),
  ('modern', 'Modern Minimal', 'wedding', 1, 2),
  ('botani', 'Botani Hijau', 'wedding', 3, 3);

-- ---------- LIBRARY LAGU ----------
create table public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null default '',
  duration_sec int,
  category text not null default 'Romantis'
    check (category in ('Romantis', 'Islami', 'Ceria', 'Instrumental', 'Formal')),
  min_tier int not null default 2 check (min_tier between 2 and 4),
  file_path text not null,             -- path di bucket "songs"
  is_active boolean not null default true,
  is_popular boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- PENGATURAN ----------
create table public.settings (
  key text primary key,
  value jsonb not null
);

insert into public.settings (key, value) values
  ('admin_whatsapp', '"6281234567890"'),
  ('bank_accounts', '[{"bank":"BCA","number":"0000000000","holder":"Nama Pemilik"}]'),
  ('revision_price', '5000'),
  ('extension_price', 'null'),
  ('extension_days', '30');

-- ---------- UNDANGAN ----------
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  event_type text not null check (event_type in ('wedding', 'birthday', 'family', 'business')),
  package_code text not null references public.packages (code),
  template_id uuid references public.templates (id),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  status text not null default 'draft' check (status in ('draft', 'active', 'disabled')),
  data jsonb not null default '{}'::jsonb,   -- data.names = kolom yang dikunci
  song_id uuid references public.songs (id) on delete set null,
  song_changes int not null default 0,
  names_locked boolean not null default false,
  lock_consent_at timestamptz,
  name_edit_credits int not null default 0,
  activated_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on public.invitations (owner_id);

create or replace function public.invitations_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_admin boolean := public.is_privileged();
  v_tier int;
  v_min int;
  v_limit int;
begin
  if tg_op = 'INSERT' then
    if not v_admin then
      new.owner_id := auth.uid();
      new.status := 'draft';
      new.activated_at := null;
      new.expires_at := null;
      new.names_locked := false;
      new.name_edit_credits := 0;
      new.song_changes := 0;
      new.lock_consent_at := null;
      new.data := new.data - 'names';
      if (select count(*) from public.invitations
          where owner_id = new.owner_id and status = 'draft') >= 3 then
        raise exception 'BATAS_DRAFT: Maksimal 3 draft yang belum dibayar.';
      end if;
    end if;
  else
    if not v_admin then
      -- kolom yang hanya boleh diubah admin / sistem
      new.owner_id := old.owner_id;
      new.status := old.status;
      new.activated_at := old.activated_at;
      new.expires_at := old.expires_at;
      new.names_locked := old.names_locked;
      new.name_edit_credits := old.name_edit_credits;
      new.song_changes := old.song_changes;
      new.created_at := old.created_at;
      if old.status <> 'draft' then
        new.package_code := old.package_code;
        new.event_type := old.event_type;
        new.slug := old.slug;
      end if;

      -- persetujuan penguncian: sekali diisi, tidak bisa dihapus
      if old.lock_consent_at is not null then
        new.lock_consent_at := old.lock_consent_at;
      elsif new.lock_consent_at is not null then
        new.lock_consent_at := now();
      end if;

      -- nama wajib didahului persetujuan
      if coalesce(new.data -> 'names', '{}'::jsonb) <> '{}'::jsonb
         and new.lock_consent_at is null then
        raise exception 'PERSETUJUAN_DIPERLUKAN: Setujui ketentuan penguncian nama terlebih dahulu.';
      end if;

      -- nama terkunci setelah aktif
      if old.names_locked
         and (new.data -> 'names') is distinct from (old.data -> 'names') then
        if old.name_edit_credits > 0 then
          new.name_edit_credits := old.name_edit_credits - 1;
        else
          raise exception 'NAMA_TERKUNCI: Nama sudah dikunci. Ajukan revisi berbayar untuk mengubahnya.';
        end if;
      end if;

      -- batas ganti lagu setelah aktif
      if old.status = 'active' and old.song_id is not null
         and new.song_id is distinct from old.song_id then
        select song_change_limit into v_limit from public.packages where code = new.package_code;
        if v_limit is not null and old.song_changes >= v_limit then
          raise exception 'BATAS_GANTI_LAGU: Kuota ganti lagu untuk paket ini sudah habis.';
        end if;
        new.song_changes := old.song_changes + 1;
      end if;
    end if;
  end if;

  -- template & lagu harus sesuai paket
  select tier into v_tier from public.packages where code = new.package_code;
  if new.template_id is not null then
    select min_tier into v_min from public.templates where id = new.template_id;
    if v_min > v_tier then
      raise exception 'TEMPLATE_TERKUNCI: Template ini tidak tersedia untuk paket Anda.';
    end if;
  end if;
  if new.song_id is not null then
    select min_tier into v_min from public.songs where id = new.song_id;
    if v_min > v_tier then
      raise exception 'LAGU_TERKUNCI: Lagu ini tidak tersedia untuk paket Anda.';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger invitations_guard before insert or update on public.invitations
  for each row execute function public.invitations_guard();

-- Undangan bisa dilihat publik?
create or replace function public.invitation_is_live(p_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.invitations
    where id = p_id and status = 'active' and expires_at > now()
  );
$$;

create or replace function public.invitation_owned(p_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.invitations where id = p_id and owner_id = auth.uid());
$$;

create or replace function public.invitation_has_feature(p_id uuid, p_feature text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce((p.features ->> p_feature)::boolean, false)
  from public.invitations i join public.packages p on p.code = i.package_code
  where i.id = p_id;
$$;

-- ---------- FOTO ----------
create table public.invitation_photos (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  file_path text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create or replace function public.photos_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_max int;
  v_status text;
  v_count int;
begin
  select p.max_photos, i.status into v_max, v_status
  from public.invitations i join public.packages p on p.code = i.package_code
  where i.id = new.invitation_id;

  if v_status <> 'active' then
    raise exception 'FOTO_SETELAH_LUNAS: Foto bisa diunggah setelah pembayaran dikonfirmasi.';
  end if;
  select count(*) into v_count from public.invitation_photos where invitation_id = new.invitation_id;
  if v_max is not null and v_count >= v_max then
    raise exception 'BATAS_FOTO: Jumlah foto sudah mencapai batas paket.';
  end if;
  return new;
end;
$$;

create trigger photos_guard before insert on public.invitation_photos
  for each row execute function public.photos_guard();

-- ---------- TAMU, RSVP, UCAPAN ----------
create table public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  name text not null,
  whatsapp text,
  qr_code text not null unique default encode(gen_random_bytes(9), 'hex'),
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  attending boolean not null,
  pax int not null default 1 check (pax between 0 and 10),
  created_at timestamptz not null default now()
);

create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  message text not null check (char_length(message) between 1 and 500),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index on public.wishes (invitation_id, created_at desc);

-- Anti spam sederhana: maks 3 ucapan per nama per undangan, maks 30 per jam per undangan
create or replace function public.wishes_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if (select count(*) from public.wishes
      where invitation_id = new.invitation_id and lower(guest_name) = lower(new.guest_name)) >= 3 then
    raise exception 'BATAS_UCAPAN: Anda sudah mengirim ucapan.';
  end if;
  if (select count(*) from public.wishes
      where invitation_id = new.invitation_id and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'BATAS_UCAPAN: Terlalu banyak ucapan, coba lagi nanti.';
  end if;
  return new;
end;
$$;

create trigger wishes_guard before insert on public.wishes
  for each row execute function public.wishes_guard();

-- ---------- ORDER ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  user_id uuid not null references public.profiles (id) on delete cascade,
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  kind text not null check (kind in ('activation', 'name_revision', 'extension')),
  base_amount int not null,
  unique_code int not null,
  amount int not null,
  status text not null default 'waiting_payment'
    check (status in ('waiting_payment', 'waiting_verification', 'paid', 'cancelled')),
  proof_path text,
  admin_note text,
  confirmed_by uuid references public.profiles (id),
  confirmed_at timestamptz,
  expires_at timestamptz not null default now() + interval '24 hours',
  created_at timestamptz not null default now()
);

create index on public.orders (status, created_at desc);

-- Client hanya boleh mengisi bukti transfer
create or replace function public.orders_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_proof text := new.proof_path;
begin
  if not public.is_privileged() then
    if old.status not in ('waiting_payment', 'waiting_verification') then
      raise exception 'ORDER_TERKUNCI: Order ini tidak bisa diubah.';
    end if;
    new := old;
    new.proof_path := v_proof;
    if v_proof is not null then
      new.status := 'waiting_verification';
    end if;
  end if;
  return new;
end;
$$;

create trigger orders_guard before update on public.orders
  for each row execute function public.orders_guard();

create or replace function public.cancel_stale_orders()
returns void
language sql security definer set search_path = public
as $$
  update public.orders set status = 'cancelled', admin_note = 'Batal otomatis: tidak dibayar 24 jam'
  where status = 'waiting_payment' and expires_at < now();
$$;

create or replace function public.create_order(p_invitation uuid, p_kind text)
returns public.orders
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v_inv public.invitations;
  v_base int;
  v_order public.orders;
begin
  perform public.cancel_stale_orders();

  select * into v_inv from public.invitations where id = p_invitation and owner_id = auth.uid();
  if not found then
    raise exception 'TIDAK_DITEMUKAN: Undangan tidak ditemukan.';
  end if;

  select * into v_order from public.orders
  where invitation_id = p_invitation and kind = p_kind
    and status in ('waiting_payment', 'waiting_verification')
  order by created_at desc limit 1;
  if found then
    return v_order;
  end if;

  if p_kind = 'activation' then
    if v_inv.status <> 'draft' then raise exception 'SUDAH_AKTIF: Undangan sudah aktif.'; end if;
    if v_inv.lock_consent_at is null then
      raise exception 'PERSETUJUAN_DIPERLUKAN: Setujui ketentuan penguncian nama terlebih dahulu.';
    end if;
    select price into v_base from public.packages where code = v_inv.package_code;
  elsif p_kind = 'name_revision' then
    if not v_inv.names_locked then raise exception 'BELUM_TERKUNCI: Nama belum dikunci.'; end if;
    select (value #>> '{}')::int into v_base from public.settings where key = 'revision_price';
  elsif p_kind = 'extension' then
    if v_inv.status <> 'active' then raise exception 'BELUM_AKTIF: Undangan belum aktif.'; end if;
    select nullif(value #>> '{}', 'null')::int into v_base from public.settings where key = 'extension_price';
    if v_base is null then raise exception 'BELUM_TERSEDIA: Perpanjangan belum tersedia.'; end if;
  else
    raise exception 'JENIS_TIDAK_VALID';
  end if;

  insert into public.orders (order_no, user_id, invitation_id, kind, base_amount, unique_code, amount)
  select
    'INV-' || to_char(now(), 'YYMMDD') || '-' || upper(encode(gen_random_bytes(2), 'hex')),
    auth.uid(), p_invitation, p_kind, v_base, c, v_base + c
  from (select 1 + floor(random() * 999)::int as c) x
  returning * into v_order;

  return v_order;
end;
$$;

create or replace function public.confirm_order(p_order uuid)
returns public.orders
language plpgsql security definer set search_path = public
as $$
declare
  v_order public.orders;
  v_days int;
begin
  if not public.is_admin() then raise exception 'KHUSUS_ADMIN'; end if;

  select * into v_order from public.orders where id = p_order for update;
  if v_order.status not in ('waiting_payment', 'waiting_verification') then
    raise exception 'STATUS_TIDAK_VALID: Order sudah diproses.';
  end if;

  if v_order.kind = 'activation' then
    select p.active_days into v_days
    from public.invitations i join public.packages p on p.code = i.package_code
    where i.id = v_order.invitation_id;
    update public.invitations
      set status = 'active', activated_at = now(),
          expires_at = now() + make_interval(days => v_days), names_locked = true
      where id = v_order.invitation_id;
  elsif v_order.kind = 'name_revision' then
    update public.invitations set name_edit_credits = name_edit_credits + 1
      where id = v_order.invitation_id;
  elsif v_order.kind = 'extension' then
    select (value #>> '{}')::int into v_days from public.settings where key = 'extension_days';
    update public.invitations
      set expires_at = greatest(expires_at, now()) + make_interval(days => v_days)
      where id = v_order.invitation_id;
  end if;

  update public.orders
    set status = 'paid', confirmed_by = auth.uid(), confirmed_at = now()
    where id = p_order
    returning * into v_order;

  insert into public.admin_logs (admin_id, action, target)
    values (auth.uid(), 'confirm_order', v_order.order_no);
  return v_order;
end;
$$;

-- Bukti tidak sesuai: kembalikan ke "Menunggu Pembayaran" + catatan
create or replace function public.reject_order(p_order uuid, p_note text)
returns public.orders
language plpgsql security definer set search_path = public
as $$
declare
  v_order public.orders;
begin
  if not public.is_admin() then raise exception 'KHUSUS_ADMIN'; end if;
  update public.orders
    set status = 'waiting_payment', admin_note = p_note, proof_path = null,
        expires_at = now() + interval '24 hours'
    where id = p_order and status in ('waiting_payment', 'waiting_verification')
    returning * into v_order;
  insert into public.admin_logs (admin_id, action, target)
    values (auth.uid(), 'reject_order', v_order.order_no);
  return v_order;
end;
$$;

-- ---------- LOG ADMIN ----------
create table public.admin_logs (
  id bigint generated always as identity primary key,
  admin_id uuid references public.profiles (id),
  action text not null,
  target text,
  created_at timestamptz not null default now()
);

-- ---------- PEMBERSIHAN ----------
-- Draft tanpa pembayaran > 7 hari dihapus; data undangan > 90 hari setelah kedaluwarsa dihapus.
create or replace function public.cleanup_old_data()
returns void
language sql security definer set search_path = public
as $$
  delete from public.invitations i
  where i.status = 'draft' and i.created_at < now() - interval '7 days'
    and not exists (select 1 from public.orders o
                    where o.invitation_id = i.id and o.status in ('waiting_verification', 'paid'));
  delete from public.invitations
  where status = 'active' and expires_at < now() - interval '90 days';
$$;
-- Jadwalkan (aktifkan ekstensi pg_cron di Database → Extensions dulu):
-- select cron.schedule('cleanup-harian', '0 3 * * *', $$select public.cleanup_old_data(); select public.cancel_stale_orders();$$);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.templates enable row level security;
alter table public.songs enable row level security;
alter table public.settings enable row level security;
alter table public.invitations enable row level security;
alter table public.invitation_photos enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;
alter table public.orders enable row level security;
alter table public.admin_logs enable row level security;

-- profiles
create policy "profil: baca milik sendiri" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy "profil: ubah milik sendiri" on public.profiles for update
  using (id = auth.uid() or public.is_admin());

-- packages, templates, songs, settings: semua boleh baca, admin kelola
create policy "paket: baca" on public.packages for select using (true);
create policy "paket: admin" on public.packages for all using (public.is_admin()) with check (public.is_admin());

create policy "template: baca" on public.templates for select using (is_active or public.is_admin());
create policy "template: admin" on public.templates for all using (public.is_admin()) with check (public.is_admin());

create policy "lagu: baca" on public.songs for select using (is_active or public.is_admin());
create policy "lagu: admin" on public.songs for all using (public.is_admin()) with check (public.is_admin());

create policy "setting: baca" on public.settings for select using (true);
create policy "setting: admin" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- invitations
create policy "undangan: baca" on public.invitations for select
  using (owner_id = auth.uid() or public.is_admin() or (status = 'active' and expires_at > now()));
create policy "undangan: buat" on public.invitations for insert
  with check (auth.uid() is not null);
create policy "undangan: ubah" on public.invitations for update
  using (owner_id = auth.uid() or public.is_admin());
create policy "undangan: hapus draft" on public.invitations for delete
  using ((owner_id = auth.uid() and status = 'draft') or public.is_admin());

-- photos
create policy "foto: baca" on public.invitation_photos for select
  using (public.invitation_owned(invitation_id) or public.is_admin() or public.invitation_is_live(invitation_id));
create policy "foto: tambah" on public.invitation_photos for insert
  with check (public.invitation_owned(invitation_id));
create policy "foto: hapus" on public.invitation_photos for delete
  using (public.invitation_owned(invitation_id) or public.is_admin());

-- guests (dikelola pemilik)
create policy "tamu: pemilik" on public.guests for all
  using (public.invitation_owned(invitation_id) or public.is_admin())
  with check (public.invitation_owned(invitation_id) or public.is_admin());

-- rsvps
create policy "rsvp: kirim" on public.rsvps for insert
  with check (public.invitation_is_live(invitation_id) and public.invitation_has_feature(invitation_id, 'rsvp'));
create policy "rsvp: baca pemilik" on public.rsvps for select
  using (public.invitation_owned(invitation_id) or public.is_admin());
create policy "rsvp: hapus pemilik" on public.rsvps for delete
  using (public.invitation_owned(invitation_id) or public.is_admin());

-- wishes
create policy "ucapan: kirim" on public.wishes for insert
  with check (public.invitation_is_live(invitation_id) and public.invitation_has_feature(invitation_id, 'wishes')
              and is_hidden = false);
create policy "ucapan: baca" on public.wishes for select
  using ((not is_hidden and public.invitation_is_live(invitation_id))
         or public.invitation_owned(invitation_id) or public.is_admin());
create policy "ucapan: sembunyikan" on public.wishes for update
  using (public.invitation_owned(invitation_id) or public.is_admin());
create policy "ucapan: hapus" on public.wishes for delete
  using (public.invitation_owned(invitation_id) or public.is_admin());

-- orders (dibuat lewat fungsi create_order)
create policy "order: baca" on public.orders for select
  using (user_id = auth.uid() or public.is_admin());
create policy "order: ubah" on public.orders for update
  using (user_id = auth.uid() or public.is_admin());

create policy "log: admin" on public.admin_logs for select using (public.is_admin());

-- Fungsi RPC hanya untuk user login
revoke execute on function public.create_order(uuid, text) from anon, public;
revoke execute on function public.confirm_order(uuid) from anon, public;
revoke execute on function public.reject_order(uuid, text) from anon, public;
revoke execute on function public.cleanup_old_data() from anon, authenticated, public;
grant execute on function public.create_order(uuid, text) to authenticated;
grant execute on function public.confirm_order(uuid) to authenticated;
grant execute on function public.reject_order(uuid, text) to authenticated;

-- =========================================================
-- STORAGE
-- photos/{invitation_id}/{file}   songs/{file}   proofs/{user_id}/{file}
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('songs', 'songs', true, 10485760, array['audio/mpeg']),
  ('proofs', 'proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "photos: upload pemilik undangan aktif" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'photos'
    and public.invitation_owned(((storage.foldername(name))[1])::uuid)
    and public.invitation_is_live(((storage.foldername(name))[1])::uuid)
  );
create policy "photos: hapus pemilik" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.invitation_owned(((storage.foldername(name))[1])::uuid));

create policy "songs: admin kelola" on storage.objects for all to authenticated
  using (bucket_id = 'songs' and public.is_admin())
  with check (bucket_id = 'songs' and public.is_admin());

create policy "proofs: upload milik sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'proofs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "proofs: baca milik sendiri / admin" on storage.objects for select to authenticated
  using (bucket_id = 'proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
