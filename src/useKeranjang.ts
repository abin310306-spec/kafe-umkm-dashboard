import { useCallback, useMemo, useRef, useState } from "react"

import { MENU, type Menu } from "./data"
import { tambahPesanan, tarikPesanan, usePesanan } from "./pesanan"

export type Baris = { menu: Menu; jumlah: number; catatan: string }
export type Status = "isi" | "mengirim" | "gagal" | "terkirim"

const BATAS = 20
const GAGAL_SIMPAN = "Browser menolak menyimpan pesanan. Cek mode privat atau sisa penyimpanan."

/** Keranjang satu meja, sekaligus pesanan meja itu yang sedang berjalan. */
export function useKeranjang(meja: string) {
  const [jumlah, setJumlah] = useState<Record<string, number>>({})
  const [catatan, setCatatan] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>("isi")
  const [noStruk, setNoStruk] = useState<number | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  // Selama mengirim, isi keranjang dikunci supaya tidak ada yang hilang waktu dikosongkan.
  const sibuk = useRef(false)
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
    await new Promise((r) => setTimeout(r, 700))
    sibuk.current = false
    if (!navigator.onLine) {
      setGalat("Pesanan belum terkirim. Cek koneksi, lalu kirim lagi.")
      return setStatus("gagal")
    }
    try {
      setNoStruk(tambahPesanan(meja, baris.map((b) => ({ id: b.menu.id, jumlah: b.jumlah, catatan: b.catatan }))).no)
    } catch {
      setGalat(GAGAL_SIMPAN)
      return setStatus("gagal")
    }
    setStatus("terkirim")
    setJumlah({})
    setCatatan({})
  }

  /** Tarik pesanan yang belum dibuat, isinya balik ke keranjang. */
  const ubahPesanan = (no: number) => {
    if (sibuk.current) return
    const lihat = semua.find((x) => x.no === no)
    const lebih = lihat?.item.find((i) => (jumlah[i.id] ?? 0) + i.jumlah > BATAS)
    if (lebih) return setGalat(`Digabung dengan keranjang jadi lebih dari ${BATAS} porsi. Kurangi keranjang dulu.`)
    let p
    try { p = tarikPesanan(no) } catch { return setGalat(GAGAL_SIMPAN) }
    if (!p) return setGalat("Pesanan ini sudah mulai dibuat, jadi tidak bisa diubah.")
    setGalat(null)
    setJumlah((j) => p.item.reduce((a, i) => ({ ...a, [i.id]: (a[i.id] ?? 0) + i.jumlah }), j))
    setCatatan((c) => p.item.reduce((a, i) => (i.catatan && i.catatan !== a[i.id]?.trim() ? { ...a, [i.id]: a[i.id]?.trim() ? `${a[i.id].trim()}, ${i.catatan}` : i.catatan } : a), c))
    setStatus("isi")
  }

  return { jumlah, catatan, baris, total, porsi, status: status === "terkirim" && !struk ? "isi" as Status : status, galat, struk, berjalan, ubah, tulisCatatan, kirim, ubahPesanan, mulaiLagi: () => { setGalat(null); setStatus("isi") } }
}

export type Keranjang = ReturnType<typeof useKeranjang>
