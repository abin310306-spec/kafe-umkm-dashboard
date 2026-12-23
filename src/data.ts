/**
 * Konsep tidak resmi. Nama menu dan harga dicatat dari dua daftar pihak ketiga bertanggal
 * Desember 2026 (kopibandung.com dan nonabelanja.com), hanya yang harganya sama di keduanya.
 * Isi menu ditulis dari nama dan foto menunya, jadi bukan resep.
 */
export type Kategori = "Kopi" | "Non-kopi" | "Tukudapan"

export type Menu = {
  id: string
  kategori: Kategori
  nama: string
  ket: string
  isi: string[]
  harga: number
}

export const KATEGORI: Kategori[] = ["Kopi", "Non-kopi", "Tukudapan"]

/** Menu dengan porsi terjual terbanyak di laporan simulasi. */
export const ANDALAN = "es-kopi-susu-tetangga"

export const MENU: Menu[] = [
  { id: "es-kopi-susu-tetangga", kategori: "Kopi", nama: "Es Kopi Susu Tetangga", ket: "Espresso, susu, gula aren", isi: ["Gula aren", "Susu", "Espresso", "Es batu"], harga: 27000 },
  { id: "kopi-hitam-tetangga", kategori: "Kopi", nama: "Kopi Hitam Tetangga", ket: "Panas, tanpa susu", isi: ["Espresso", "Air panas"], harga: 24000 },
  { id: "kopi-filter", kategori: "Kopi", nama: "Kopi Filter Pagi", ket: "Seduh saring, ringan", isi: ["Kopi seduh saring"], harga: 28000 },
  { id: "earl-grey-milk-tea", kategori: "Non-kopi", nama: "Iced Earl Grey Milk Tea", ket: "Teh earl grey, susu", isi: ["Teh earl grey", "Susu", "Es batu"], harga: 35000 },
  { id: "es-teh-remon", kategori: "Non-kopi", nama: "Es Teh Remon", ket: "Teh, lemon, es", isi: ["Teh", "Lemon", "Es batu"], harga: 26000 },
  { id: "donat-kampoeng", kategori: "Tukudapan", nama: "Donat Kampoeng", ket: "Tabur gula halus", isi: ["Donat", "Gula halus"], harga: 8000 },
  { id: "bolu-gula-aren", kategori: "Tukudapan", nama: "Bolu Gula Aren", ket: "Empuk, wangi gula aren", isi: ["Bolu", "Gula aren"], harga: 13000 },
  { id: "onigiri", kategori: "Tukudapan", nama: "Onigiri Tuna Mayo", ket: "Nasi, tuna mayo, nori", isi: ["Nasi", "Tuna mayo", "Nori"], harga: 17000 },
  { id: "lumpia-ayam", kategori: "Tukudapan", nama: "Lumpia Ayam", ket: "Goreng, isi ayam", isi: ["Kulit lumpia", "Ayam"], harga: 8000 },
]

export const angka = (n: number) => Math.round(n).toLocaleString("id-ID")
export const rupiah = (n: number) => `Rp\u00a0${angka(n)}`
