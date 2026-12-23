-- Dihitung dari pesanan yang benar-benar masuk. security_invoker: aturan akses tabelnya tetap berlaku.
create view public.penjualan_menu with (security_invoker = true) as
select i.menu_id, m.nama, m.kategori,
       sum(i.jumlah)::int as porsi,
       sum(i.jumlah * i.harga)::int as omzet,
       sum(i.jumlah * (i.harga - i.modal))::int as untung
from public.item_pesanan i
join public.pesanan p on p.no = i.pesanan_no
join public.menu m on m.id = i.menu_id
where p.tahap = 'lunas' and p.masuk >= now() - interval '7 days'
group by i.menu_id, m.nama, m.kategori;

create view public.jam_ramai with (security_invoker = true) as
select extract(isodow from masuk at time zone 'Asia/Jakarta')::int as hari,
       extract(hour from masuk at time zone 'Asia/Jakarta')::int as jam,
       count(*)::int as pesanan
from public.pesanan
where tahap <> 'batal' and masuk >= now() - interval '7 days'
group by 1, 2;

revoke all on public.penjualan_menu, public.jam_ramai from anon, authenticated;
grant select on public.penjualan_menu, public.jam_ramai to authenticated;
