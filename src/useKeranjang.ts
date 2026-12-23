import { useCallback, useMemo, useRef, useState } from "react"

import { MENU, type Menu } from "./data"
import { CONTOH } from "./server"
import { tambahPesanan, tarikPesanan, usePesanan } from "./pesanan"

export type Baris = { menu: Menu; jumlah: number; catatan: string }
export type Status = "isi" | "mengirim" | "gagal" | "terkirim"

const BATAS = 20
const PUTUS = "Pesanan belum terkirim. Cek koneksi, lalu kirim lagi."
const GAGAL_SIMPAN = CONTOH ? "Browser menolak menyimpan pesanan. Cek mode privat atau sisa penyimpanan." : PUTUS
const KATA_SERVER: Record<string, string> = {
  HARGA_BERUBAH: "Harganya baru saja berubah. Muat ulang halaman, lalu pesan lagi.",
  MENU_HABIS: "Ada menu yang baru saja habis. Muat ulang halaman, lalu pesan lagi.",
  TERLALU_RAMAI: "Kasir lagi penuh. Coba kirim lagi beberapa menit lagi.",
}
const kataGalat = (e: unknown) => KATA_SERVER[(e as Error)?.message] ?? GAGAL_SIMPAN
/** randomUUID cuma ada di https dan localhost. */
const kunciBaru = () => crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16))

/** Keranjang satu meja, sekaligus pesanan meja itu yang sedang berjalan. */
export function useKeranjang(meja: string) {
  const [jumlah, setJumlah] = useState<Record<string, number>>({})
  const [catatan, setCatatan] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>("isi")
  const [noStruk, setNoStruk] = useState<number | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  // Selama mengirim, isi keranjang dikunci supaya tidak ada yang hilang waktu dikosongkan.
  const sibuk = useRef(false)
  // Kunci kiriman terakhir. Isi yang sama dikirim ulang dengan kunci yang sama.
  const kiriman = useRef({ isi: "", kunci: "" })
  const semua = usePesanan()

  const baris = useMemo<Baris[]>(
    () => MENU.filter((m) => jumlah[m.id] > 0).map((menu) => ({ menu, jumlah: jumlah[menu.id], catatan: (catatan[menu.id] ?? "").trim() })),
    [jumlah, catatan],
  )
  const total = baris.reduce((s, b) => s + b.jumlah * b.menu.harga, 0)
  const porsi = baris.reduce((s, b) => s + b.jumlah, 0)
  const struk = semua.find((p) => p.no === noStruk && p.meja === meja) ?? null
  const berjalan = semua.filter((p) => p.meja === meja && p.tahap !== "lunas")

  const ubah = useCallback((id: string, selisih: number) => {
    if (sibuk.current) return
    setGalat(null)
    setJumlah((j) => ({ ...j, [id]: Math.min(BATAS, Math.max(0, (j[id] ?? 0) + selisih)) }))
    setStatus("isi")
  }, [])

  const tulisCatatan = useCallback((id: string, teks: string) => {
    if (!sibuk.current) setCatatan((c) => ({ ...c, [id]: teks }))
  }, [])

  const kirim = async () => {
    if (!baris.length || sibuk.current) return
    sibuk.current = true
    setGalat(null)
    setStatus("mengirim")
    if (CONTOH) await new Promise((r) => setTimeout(r, 700))
    if (!navigator.onLine) {
      sibuk.current = false
      setGalat(PUTUS)
      return setStatus("gagal")
    }
    try {
      const item = baris.map((b) => ({ id: b.menu.id, jumlah: b.jumlah, catatan: b.catatan })), isi = JSON.stringify(item)
      if (kiriman.current.isi !== isi) kiriman.current = { isi, kunci: kunciBaru() }
      setNoStruk((await tambahPesanan(kiriman.current.kunci, meja, item)).no)
      kiriman.current = { isi: "", kunci: "" }
    } catch (e) {
      setGalat(kataGalat(e))
      return setStatus("gagal")
    } finally {
      sibuk.current = false
    }
    setStatus("terkirim")
    setJumlah({})
    setCatatan({})
  }

  /** Tarik pesanan yang belum dibuat, isinya balik ke keranjang. */
  const ubahPesanan = async (no: number) => {
    if (sibuk.current) return
    const lihat = semua.find((x) => x.no === no)
    const lebih = lihat?.item.find((i) => (jumlah[i.id] ?? 0) + i.jumlah > BATAS)
    if (lebih) return setGalat(`Digabung dengan keranjang jadi lebih dari ${BATAS} porsi. Kurangi keranjang dulu.`)
    let p
    sibuk.current = true
    try { p = await tarikPesanan(no) } catch { return setGalat(CONTOH ? GAGAL_SIMPAN : "Belum bisa diubah. Cek koneksi, lalu coba lagi.") } finally { sibuk.current = false }
    if (!p) return setGalat("Pesanan ini sudah mulai dibuat, jadi tidak bisa diubah.")
    setGalat(null)
    setJumlah((j) => p.item.reduce((a, i) => ({ ...a, [i.id]: (a[i.id] ?? 0) + i.jumlah }), j))
    setCatatan((c) => p.item.reduce((a, i) => (i.catatan && i.catatan !== a[i.id]?.trim() ? { ...a, [i.id]: a[i.id]?.trim() ? `${a[i.id].trim()}, ${i.catatan}` : i.catatan } : a), c))
    setStatus("isi")
  }

  return { jumlah, catatan, baris, total, porsi, status: status === "terkirim" && !struk ? "isi" as Status : status, galat, struk, berjalan, ubah, tulisCatatan, kirim, ubahPesanan, mulaiLagi: () => { setGalat(null); setStatus("isi") } }
}

export type Keranjang = ReturnType<typeof useKeranjang>
