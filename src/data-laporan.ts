/** Laporan mingguan SIMULASI. Semua angka penjualan, jam ramai dan untung di sini karangan, bukan data Toko Kopi Tuku. */
import { MENU, type Menu } from "./data"

export const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
export const JAM = [7, 9, 11, 13, 15, 17, 19]
/** Jumlah pesanan, baris = jam, kolom = hari. */
export const PESANAN_JAM = [
  [14, 13, 15, 14, 12, 6, 5],
  [6, 7, 6, 7, 6, 9, 10],
  [5, 5, 6, 5, 6, 11, 12],
  [8, 9, 8, 9, 10, 12, 11],
  [7, 6, 7, 8, 9, 15, 16],
  [11, 10, 11, 12, 14, 19, 18],
  [6, 6, 7, 7, 9, 12, 9],
]

/** id menu: [porsi terjual seminggu, untung per porsi]. */
const JUALAN: Record<string, [number, number]> = {
  "es-kopi-susu-tetangga": [132, 11500], "kopi-hitam-tetangga": [58, 12000], "kopi-filter": [36, 15500],
  "earl-grey-milk-tea": [47, 13500], "es-teh-remon": [64, 10500], "donat-kampoeng": [118, 3500],
  "bolu-gula-aren": [76, 5500], onigiri: [41, 6000], "lumpia-ayam": [83, 4500],
}

export type Penjualan = { menu: Menu; porsi: number; untung: number; kelompok: string }

const rata = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length
export const RATA_PORSI = rata(Object.values(JUALAN).map((j) => j[0]))
export const RATA_UNTUNG = rata(Object.values(JUALAN).map((j) => j[1]))

export const PENJUALAN: Penjualan[] = MENU.map((menu) => {
  const [porsi, untung] = JUALAN[menu.id]
  const laris = porsi >= RATA_PORSI, tebal = untung >= RATA_UNTUNG
  return { menu, porsi, untung, kelompok: laris ? (tebal ? "Laris, untung tebal" : "Laris, untung tipis") : tebal ? "Sepi, untung tebal" : "Sepi, untung tipis" }
})

export const MINGGU_INI = {
  porsi: PENJUALAN.reduce((s, p) => s + p.porsi, 0),
  omzet: PENJUALAN.reduce((s, p) => s + p.porsi * p.menu.harga, 0),
  untung: PENJUALAN.reduce((s, p) => s + p.porsi * p.untung, 0),
}

/** Rata-rata pesanan per jam buka: akhir pekan jam 15 sampai 19 dibanding hari biasa di jam yang sama. */
const sore = PESANAN_JAM.slice(4)
export const KALI_SORE = rata(sore.flatMap((r) => r.slice(5))) / rata(sore.flatMap((r) => r.slice(0, 5)))
