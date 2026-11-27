-- =========================================================
-- 0003: perbaikan "function gen_random_bytes(integer) does not exist"
-- Di Supabase, pgcrypto ada di skema "extensions", jadi fungsi order
-- perlu ikut mencari di skema tersebut.
-- =========================================================
alter function public.create_order(uuid, text) set search_path = public, extensions;
