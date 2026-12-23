import { useEffect, useState, useSyncExternalStore } from "react"

import { MENU, type Menu } from "./data"
import { CONTOH, kirimKeServer, pindahDiServer, tarikDariServer, usePunyaku, useRuang } from "./server"

/** Urutan hidup satu pesanan. Kasir yang memindahkan, pelanggan dan laporan ikut membaca. */
export const TAHAP = ["baru", "dibuat", "diantar", "lunas"] as const
export type Tahap = (typeof TAHAP)[number]

export type Item = { id: string; jumlah: number; catatan: string; harga?: number }
export type Pesanan = { no: number; kunci?: string; meja: string; item: Item[]; total: number; masuk: number; tahap: Tahap; diubah: number }

const KUNCI = "kopi-tuku-konsep:pesanan"
const MENIT = 60_000

export const menuDari = (id: string): Menu | undefined => MENU.find((m) => m.id === id)
export const hitung = (item: Item[]) => item.reduce((s, i) => s + i.jumlah * (menuDari(i.id)?.harga ?? 0), 0)
export const jam = (t: number) => new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })

/** Isi awal supaya layar kasir tidak kosong waktu pertama dibuka. */
function contoh(): Pesanan[] {
  const t = Date.now()
  const buat = (no: number, meja: string, lalu: number, tahap: Tahap, item: Item[]): Pesanan => ({ no, meja, item, total: hitung(item), masuk: t - lalu * MENIT, tahap, diubah: t - lalu * MENIT })
  return [
    buat(13, "Meja 09", 24, "diantar", [{ id: "onigiri", jumlah: 2, catatan: "tolong dipotong" }, { id: "es-teh-remon", jumlah: 2, catatan: "" }]),
    buat(14, "Meja 02", 12, "dibuat", [{ id: "kopi-filter", jumlah: 1, catatan: "" }, { id: "donat-kampoeng", jumlah: 3, catatan: "" }]),
    buat(15, "Meja 07", 6, "baru", [{ id: "kopi-hitam-tetangga", jumlah: 1, catatan: "tanpa gula" }]),
    buat(16, "Bawa pulang", 2, "baru", [{ id: "es-kopi-susu-tetangga", jumlah: 3, catatan: "" }]),
  ]
}

const sah = (p: Pesanan) => p && typeof p.no === "number" && Array.isArray(p.item) && TAHAP.includes(p.tahap)

let mentah: string | null | undefined
let daftar: Pesanan[] = []
const pendengar = new Set<() => void>()

function baca(): Pesanan[] {
  let teks: string | null = null
  try { teks = localStorage.getItem(KUNCI) } catch { /* penyimpanan diblokir: pakai yang di memori */ }
  if (mentah !== undefined && teks === mentah) return daftar
  mentah = teks
  try {
    const isi = JSON.parse(teks ?? "null")
    daftar = Array.isArray(isi) ? isi.filter(sah) : contoh()
  } catch {
    daftar = contoh()
  }
  return daftar
}

/** Menyimpan dulu, baru memberi tahu layar lain. Melempar galat kalau browser menolak menyimpan. */
function simpan(baru: Pesanan[]) {
  // Yang dibuang cuma pesanan lunas dari hari-hari sebelumnya.
  const hariIni = new Date().toDateString()
  const teks = JSON.stringify(baru.filter((p) => p.tahap !== "lunas" || new Date(p.diubah).toDateString() === hariIni))
  localStorage.setItem(KUNCI, teks)
  mentah = teks
  daftar = JSON.parse(teks)
  pendengar.forEach((f) => f())
}

function langganan(f: () => void) {
  pendengar.add(f)
  const lain = (e: StorageEvent) => (e.key === KUNCI || e.key === null) && f()
  window.addEventListener("storage", lain)
  return () => { pendengar.delete(f); window.removeEventListener("storage", lain) }
}

const useContoh = () => useSyncExternalStore(langganan, baca)
/** Pesanan milik HP ini. */
export const usePesanan = CONTOH ? useContoh : usePunyaku
/** Semua pesanan, untuk kasir dan pemilik. */
export const useAntrean = CONTOH ? useContoh : () => useRuang().antrean

/** `kunci` harus sama waktu mengirim ulang isi yang sama, supaya server tidak mencatatnya dua kali. */
export async function tambahPesanan(kunci: string, meja: string, item: Item[]): Promise<Pesanan> {
  if (!CONTOH) return kirimKeServer(kunci, meja, item, hitung(item))
  const lama = baca(), t = Date.now()
  const p: Pesanan = { no: Math.max(16, ...lama.map((x) => x.no)) + 1, meja, item, total: hitung(item), masuk: t, tahap: "baru", diubah: t }
  simpan([...lama, p])
  return p
}
/** Pindah hanya kalau tahapnya masih sama dengan yang dilihat kasir. false artinya sudah didahului layar lain. */
export async function pindahTahap(no: number, dari: Tahap, ke: Tahap): Promise<boolean> {
  if (!CONTOH) return pindahDiServer(no, dari, ke)
  const lama = baca()
  if (lama.find((p) => p.no === no)?.tahap !== dari) return false
  simpan(lama.map((p) => (p.no === no ? { ...p, tahap: ke, diubah: Date.now() } : p)))
  return true
}
/** Pelanggan hanya bisa menarik pesanan yang belum mulai dibuat. */
export async function tarikPesanan(no: number): Promise<Pesanan | null> {
  if (!CONTOH) return tarikDariServer(no)
  const p = baca().find((x) => x.no === no)
  if (p?.tahap !== "baru") return null
  simpan(baca().filter((x) => x.no !== no))
  return p
}
export const isiUlangContoh = async () => simpan(contoh())

/** Waktu sekarang, diperbarui tiap 20 detik untuk hitungan menit. */
export function useSekarang() {
  const [t, setT] = useState(Date.now)
  useEffect(() => {
    const i = setInterval(() => setT(Date.now()), 20_000)
    return () => clearInterval(i)
  }, [])
  return t
}
export const menitSejak = (t: number, sekarang: number) => Math.max(0, Math.floor((sekarang - t) / MENIT))
