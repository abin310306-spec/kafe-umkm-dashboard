-- Kuncinya dibuat di HP pelanggan. Kirim ulang dengan kunci yang sama mengembalikan pesanan yang sudah ada.
drop function public.kirim_pesanan(text, jsonb, integer);
drop function dapur.kirim_pesanan(text, jsonb, integer);

create function dapur.kirim_pesanan(p_kunci uuid, p_meja text, p_item jsonb, p_total integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.pesanan; t integer; n integer;
begin
  if p_kunci is null or jsonb_typeof(p_item) is distinct from 'array' or jsonb_array_length(p_item) not between 1 and 20 then
    raise exception 'ISI_TIDAK_SAH';
  end if;
  perform pg_advisory_xact_lock(4017);
  select * into p from public.pesanan where kunci = p_kunci;
  if found then return dapur.jadi_json(p); end if;
  if (select count(*) from public.pesanan where masuk > now() - interval '10 minutes') >= 40 then
    raise exception 'TERLALU_RAMAI';
  end if;
  select sum(m.harga * x.jumlah), count(*) into t, n
    from jsonb_to_recordset(p_item) as x(id text, jumlah integer, catatan text)
    join public.menu m on m.id = x.id and m.tersedia;
  if n <> jsonb_array_length(p_item) then raise exception 'MENU_HABIS'; end if;
  if t is distinct from p_total then raise exception 'HARGA_BERUBAH'; end if;
  insert into public.pesanan (kunci, meja, total) values (p_kunci, p_meja, t) returning * into p;
  insert into public.item_pesanan (pesanan_no, menu_id, jumlah, harga, modal, catatan)
    select p.no, m.id, x.jumlah, m.harga, m.modal, coalesce(trim(x.catatan), '')
    from jsonb_to_recordset(p_item) as x(id text, jumlah integer, catatan text) join public.menu m on m.id = x.id;
  return dapur.jadi_json(p);
end $$;
create function public.kirim_pesanan(p_kunci uuid, p_meja text, p_item jsonb, p_total integer) returns jsonb language sql set search_path = '' as $$ select dapur.kirim_pesanan(p_kunci, p_meja, p_item, p_total) $$;

revoke execute on function dapur.kirim_pesanan(uuid, text, jsonb, integer), public.kirim_pesanan(uuid, text, jsonb, integer) from public;
grant execute on function dapur.kirim_pesanan(uuid, text, jsonb, integer), public.kirim_pesanan(uuid, text, jsonb, integer) to anon, authenticated;
