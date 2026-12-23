-- Konsep tidak resmi. Modal per porsi adalah angka simulasi, bukan data Toko Kopi Tuku.
create schema if not exists dapur;
revoke all on schema dapur from public;
grant usage on schema dapur to anon, authenticated;

create table public.menu (
  id text primary key,
  kategori text not null check (kategori in ('Kopi', 'Non-kopi', 'Tukudapan')),
  nama text not null,
  harga integer not null check (harga > 0),
  modal integer not null check (modal >= 0 and modal <= harga),
  tersedia boolean not null default true
);
comment on column public.menu.modal is 'Simulasi. Hanya terbaca oleh petugas lewat laporan.';

create table public.petugas (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dibuat timestamptz not null default now()
);

create table public.pesanan (
  no bigint generated always as identity primary key,
  kunci uuid not null unique default gen_random_uuid(),
  meja text not null check (meja ~ '^(Meja [0-9]{2}|Bawa pulang)$'),
  tahap text not null default 'baru' check (tahap in ('baru', 'dibuat', 'diantar', 'lunas', 'batal')),
  total integer not null check (total > 0),
  masuk timestamptz not null default now(),
  diubah timestamptz not null default now()
);
create index pesanan_masuk on public.pesanan (masuk desc);
create index pesanan_berjalan on public.pesanan (tahap) where tahap in ('baru', 'dibuat', 'diantar');

create table public.item_pesanan (
  pesanan_no bigint not null references public.pesanan (no) on delete cascade,
  menu_id text not null references public.menu (id),
  jumlah integer not null check (jumlah between 1 and 20),
  harga integer not null check (harga > 0),
  modal integer not null check (modal >= 0),
  catatan text not null default '' check (length(catatan) <= 120),
  primary key (pesanan_no, menu_id)
);
create index item_pesanan_menu on public.item_pesanan (menu_id);

alter table public.menu enable row level security;
alter table public.petugas enable row level security;
alter table public.pesanan enable row level security;
alter table public.item_pesanan enable row level security;

revoke all on public.menu, public.petugas, public.pesanan, public.item_pesanan from anon, authenticated;
grant select (id, kategori, nama, harga, tersedia) on public.menu to anon, authenticated;
grant select on public.petugas to authenticated;
grant select (no, meja, tahap, total, masuk, diubah), update (tahap) on public.pesanan to authenticated;
grant select on public.item_pesanan to authenticated;

create policy "menu boleh dibaca siapa saja" on public.menu for select to anon, authenticated using (true);
create policy "petugas melihat dirinya sendiri" on public.petugas for select to authenticated using (user_id = (select auth.uid()));
create policy "petugas membaca pesanan" on public.pesanan for select to authenticated
  using (exists (select 1 from public.petugas where user_id = (select auth.uid())));
create policy "petugas memindah pesanan" on public.pesanan for update to authenticated
  using (exists (select 1 from public.petugas where user_id = (select auth.uid())))
  with check (exists (select 1 from public.petugas where user_id = (select auth.uid())));
create policy "petugas membaca isi pesanan" on public.item_pesanan for select to authenticated
  using (exists (select 1 from public.petugas where user_id = (select auth.uid())));

-- Tahap cuma boleh maju atau mundur satu langkah. Batal hanya dari baru.
create function dapur.jaga_tahap() returns trigger language plpgsql set search_path = '' as $$
declare urut constant text[] := array['baru', 'dibuat', 'diantar', 'lunas'];
begin
  if new.tahap is distinct from old.tahap then
    if not (coalesce(abs(array_position(urut, new.tahap) - array_position(urut, old.tahap)), 0) = 1
            or (old.tahap = 'baru' and new.tahap = 'batal')) then
      raise exception 'Tahap tidak boleh pindah dari % ke %', old.tahap, new.tahap using errcode = 'P0001';
    end if;
    new.diubah := now();
  end if;
  return new;
end $$;
create trigger jaga_tahap before update on public.pesanan for each row execute function dapur.jaga_tahap();

create function dapur.jadi_json(p public.pesanan) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('no', p.no, 'kunci', p.kunci, 'meja', p.meja, 'tahap', p.tahap, 'total', p.total, 'masuk', p.masuk, 'diubah', p.diubah,
    'item_pesanan', (select coalesce(jsonb_agg(jsonb_build_object('menu_id', i.menu_id, 'jumlah', i.jumlah, 'harga', i.harga, 'catatan', i.catatan)), '[]'::jsonb)
                     from public.item_pesanan i where i.pesanan_no = p.no))
$$;

-- Pelanggan tidak punya akun, jadi pesanannya dibuka dengan kunci acak yang hanya ada di HP-nya.
create function dapur.kirim_pesanan(p_meja text, p_item jsonb, p_total integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.pesanan; t integer; n integer;
begin
  if jsonb_typeof(p_item) is distinct from 'array' or jsonb_array_length(p_item) not between 1 and 20 then
    raise exception 'ISI_TIDAK_SAH';
  end if;
  perform pg_advisory_xact_lock(4017);
  if (select count(*) from public.pesanan where masuk > now() - interval '10 minutes') >= 40 then
    raise exception 'TERLALU_RAMAI';
  end if;
  select sum(m.harga * x.jumlah), count(*) into t, n
    from jsonb_to_recordset(p_item) as x(id text, jumlah integer, catatan text)
    join public.menu m on m.id = x.id and m.tersedia;
  if n <> jsonb_array_length(p_item) then raise exception 'MENU_HABIS'; end if;
  if t is distinct from p_total then raise exception 'HARGA_BERUBAH'; end if;
  insert into public.pesanan (meja, total) values (p_meja, t) returning * into p;
  insert into public.item_pesanan (pesanan_no, menu_id, jumlah, harga, modal, catatan)
    select p.no, m.id, x.jumlah, m.harga, m.modal, coalesce(trim(x.catatan), '')
    from jsonb_to_recordset(p_item) as x(id text, jumlah integer, catatan text) join public.menu m on m.id = x.id;
  return dapur.jadi_json(p);
end $$;

create function dapur.lihat_pesanan(p_kunci uuid[]) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(dapur.jadi_json(p) order by p.no), '[]'::jsonb)
  from public.pesanan p where p.kunci = any (p_kunci[1:30]) and p.tahap <> 'batal'
$$;

create function dapur.tarik_pesanan(p_kunci uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.pesanan;
begin
  update public.pesanan set tahap = 'batal' where kunci = p_kunci and tahap = 'baru' returning * into p;
  if not found then return null; end if;
  return dapur.jadi_json(p);
end $$;

create function public.kirim_pesanan(p_meja text, p_item jsonb, p_total integer) returns jsonb language sql set search_path = '' as $$ select dapur.kirim_pesanan(p_meja, p_item, p_total) $$;
create function public.lihat_pesanan(p_kunci uuid[]) returns jsonb language sql stable set search_path = '' as $$ select dapur.lihat_pesanan(p_kunci) $$;
create function public.tarik_pesanan(p_kunci uuid) returns jsonb language sql set search_path = '' as $$ select dapur.tarik_pesanan(p_kunci) $$;

revoke execute on all functions in schema dapur from public, anon, authenticated;
grant execute on function dapur.kirim_pesanan(text, jsonb, integer), dapur.lihat_pesanan(uuid[]), dapur.tarik_pesanan(uuid) to anon, authenticated;
revoke execute on function public.kirim_pesanan(text, jsonb, integer), public.lihat_pesanan(uuid[]), public.tarik_pesanan(uuid) from public;
grant execute on function public.kirim_pesanan(text, jsonb, integer), public.lihat_pesanan(uuid[]), public.tarik_pesanan(uuid) to anon, authenticated;

alter publication supabase_realtime add table public.pesanan;

insert into public.menu (id, kategori, nama, harga, modal) values
  ('es-kopi-susu-tetangga', 'Kopi', 'Es Kopi Susu Tetangga', 27000, 15500),
  ('kopi-hitam-tetangga', 'Kopi', 'Kopi Hitam Tetangga', 24000, 12000),
  ('kopi-filter', 'Kopi', 'Kopi Filter Pagi', 28000, 12500),
  ('earl-grey-milk-tea', 'Non-kopi', 'Iced Earl Grey Milk Tea', 35000, 21500),
  ('es-teh-remon', 'Non-kopi', 'Es Teh Remon', 26000, 15500),
  ('donat-kampoeng', 'Tukudapan', 'Donat Kampoeng', 8000, 4500),
  ('bolu-gula-aren', 'Tukudapan', 'Bolu Gula Aren', 13000, 7500),
  ('onigiri', 'Tukudapan', 'Onigiri Tuna Mayo', 17000, 11000),
  ('lumpia-ayam', 'Tukudapan', 'Lumpia Ayam', 8000, 3500);
