-- Arsip pegawai: Perjanjian Kerja (PDF) dan Rekap Absen bulanan, dikirim otomatis oleh aplikasi Absen Batang Garing.
-- Terpisah dari kasir_data supaya tidak ikut sinkron ke tablet kasir. Hanya pemilik (akun cloud) yang bisa membaca.
-- Jalankan sekali di Supabase → SQL Editor. Kunci kiriman (arsip_kunci) diisi terpisah, jangan disimpan di repo.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.arsip_pegawai (
  id          bigint generated always as identity primary key,
  owner       uuid        not null references auth.users(id) on delete cascade,
  kunci       text        not null,                 -- kontrak:<id kontrak> / rekap:<YYYY-MM>
  jenis       text        not null check (jenis in ('kontrak', 'rekap')),
  id_staf     text,
  nama        text        not null default '',
  periode     text        not null default '',
  status      text,
  ringkas     jsonb       not null default '{}'::jsonb,
  data        jsonb       not null default '{}'::jsonb,
  file_nama   text,
  file_mime   text,
  file_ukuran integer,
  file_isi    bytea,
  sumber_at   timestamptz,
  updated_at  timestamptz not null default now(),
  unique (owner, kunci)
);
create index if not exists arsip_pegawai_owner_jenis on public.arsip_pegawai (owner, jenis, periode);

alter table public.arsip_pegawai enable row level security;
drop policy if exists "arsip baca milik sendiri" on public.arsip_pegawai;
create policy "arsip baca milik sendiri" on public.arsip_pegawai
  for select to authenticated using (owner = (select auth.uid()));
drop policy if exists "arsip hapus milik sendiri" on public.arsip_pegawai;
create policy "arsip hapus milik sendiri" on public.arsip_pegawai
  for delete to authenticated using (owner = (select auth.uid()));
revoke all on public.arsip_pegawai from anon;
grant select, delete on public.arsip_pegawai to authenticated;

-- Kunci kiriman dari aplikasi Absen (disimpan sebagai hash) dan pemilik arsip. Tidak bisa dibaca dari luar.
create table if not exists public.arsip_kunci (
  id         int  primary key default 1 check (id = 1),
  token_hash text not null,
  owner      uuid not null references auth.users(id) on delete cascade
);
alter table public.arsip_kunci enable row level security;
revoke all on public.arsip_kunci from anon, authenticated;

-- Dipanggil aplikasi Absen (kunci publishable + token rahasia). Menyimpan/memperbarui satu arsip, atau menghapusnya.
create or replace function public.arsip_terima(p_token text, p_item jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_owner uuid;
  v_file  bytea;
  v_id    bigint;
begin
  select owner into v_owner from arsip_kunci where token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if v_owner is null then raise exception 'kunci arsip salah' using errcode = '42501'; end if;
  if coalesce(p_item->>'kunci', '') = '' or p_item->>'jenis' not in ('kontrak', 'rekap') then
    raise exception 'data arsip tidak lengkap';
  end if;
  if (p_item->>'hapus')::boolean is true then
    delete from arsip_pegawai where owner = v_owner and kunci = p_item->>'kunci';
    return jsonb_build_object('ok', true, 'hapus', true);
  end if;
  if p_item ? 'file_b64' then
    v_file := decode(p_item->>'file_b64', 'base64');
    if length(v_file) > 6 * 1024 * 1024 then raise exception 'file arsip terlalu besar'; end if;
  end if;
  insert into arsip_pegawai as a (owner, kunci, jenis, id_staf, nama, periode, status, ringkas, data, file_nama, file_mime, file_ukuran, file_isi, sumber_at, updated_at)
  values (v_owner, p_item->>'kunci', p_item->>'jenis', nullif(p_item->>'id_staf', ''), coalesce(p_item->>'nama', ''), coalesce(p_item->>'periode', ''),
          p_item->>'status', coalesce(p_item->'ringkas', '{}'::jsonb), coalesce(p_item->'data', '{}'::jsonb),
          p_item->>'file_nama', p_item->>'file_mime', length(v_file), v_file, (p_item->>'sumber_at')::timestamptz, now())
  on conflict (owner, kunci) do update set
    jenis = excluded.jenis, id_staf = excluded.id_staf, nama = excluded.nama, periode = excluded.periode, status = excluded.status,
    ringkas = excluded.ringkas, data = excluded.data, sumber_at = excluded.sumber_at, updated_at = now(),
    file_nama = coalesce(excluded.file_nama, a.file_nama), file_mime = coalesce(excluded.file_mime, a.file_mime),
    file_ukuran = coalesce(excluded.file_ukuran, a.file_ukuran), file_isi = coalesce(excluded.file_isi, a.file_isi)
  returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;
revoke all on function public.arsip_terima(text, jsonb) from public;
grant execute on function public.arsip_terima(text, jsonb) to anon, authenticated;

-- Unduh file arsip (PDF) sebagai base64. Berjalan dengan hak pemanggil, jadi RLS tetap berlaku.
create or replace function public.arsip_file(p_id bigint)
returns table (nama text, mime text, b64 text) language sql stable security invoker set search_path = public as $$
  select file_nama, file_mime, encode(file_isi, 'base64') from arsip_pegawai where id = p_id and file_isi is not null;
$$;
revoke all on function public.arsip_file(bigint) from public, anon;
grant execute on function public.arsip_file(bigint) to authenticated;
