import { useCallback, useMemo, useState } from "react"

import { MENU, type Menu } from "./data"

export type Baris = { menu: Menu; jumlah: number; catatan: string }
export type Pesanan = { no: number; meja: string; baris: Baris[]; total: number; jam: string }
export type Status = "isi" | "mengirim" | "gagal" | "terkirim"

const KUNCI = "kafe-contoh:pesanan"

function bacaPesanan(): Pesanan[] {
  try {
    const isi = JSON.parse(localStorage.getItem(KUNCI) ?? "[]")
    return Array.isArray(isi) ? isi : []
  } catch {
    return []
  }
}

/** Keranjang satu meja. Pesanan demo disimpan di browser ini saja. */
export function useKeranjang(meja: string) {
  const [jumlah, setJumlah] = useState<Record<string, number>>({})
  const [catatan, setCatatan] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>("isi")
  const [struk, setStruk] = useState<Pesanan | null>(null)

  const baris = useMemo<Baris[]>(
    () => MENU.filter((m) => jumlah[m.id] > 0).map((menu) => ({ menu, jumlah: jumlah[menu.id], catatan: (catatan[menu.id] ?? "").trim() })),
    [jumlah, catatan],
  )
  const total = baris.reduce((s, b) => s + b.jumlah * b.menu.harga, 0)
  const porsi = baris.reduce((s, b) => s + b.jumlah, 0)

  const ubah = useCallback((id: string, selisih: number) => {
    setJumlah((j) => ({ ...j, [id]: Math.min(20, Math.max(0, (j[id] ?? 0) + selisih)) }))
    setStatus("isi")
  }, [])

  const tulisCatatan = useCallback((id: string, teks: string) => setCatatan((c) => ({ ...c, [id]: teks })), [])

  const kirim = async () => {
    if (!baris.length || status === "mengirim") return
    setStatus("mengirim")
    await new Promise((r) => setTimeout(r, 700))
    if (!navigator.onLine) return setStatus("gagal")
    const lama = bacaPesanan()
    const pesanan: Pesanan = {
      no: (lama.at(-1)?.no ?? 16) + 1,
      meja,
      baris,
      total,
      jam: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    }
    try {
      localStorage.setItem(KUNCI, JSON.stringify([...lama, pesanan].slice(-50)))
    } catch {
      return setStatus("gagal")
    }
    setStruk(pesanan)
    setStatus("terkirim")
    setJumlah({})
    setCatatan({})
  }

  return { jumlah, catatan, baris, total, porsi, status, struk, ubah, tulisCatatan, kirim, mulaiLagi: () => setStatus("isi") }
}

export type Keranjang = ReturnType<typeof useKeranjang>
