/** Menu contoh. Nama kafe, harga dan isi bukan dari kafe sungguhan. */
export type Kategori = "Kopi" | "Teh & susu" | "Cemilan"

export type Menu = {
  id: string
  kategori: Kategori
  nama: string
  ket: string
  isi: string[]
  harga: number
}

export const KATEGORI: Kategori[] = ["Kopi", "Teh & susu", "Cemilan"]

/** Menu dengan porsi terjual terbanyak di laporan contoh. */
export const ANDALAN = "es-kopi-susu"

export const MENU: Menu[] = [
  { id: "es-kopi-susu", kategori: "Kopi", nama: "Es Kopi Susu Gula Aren", ket: "Espresso, susu, gula aren cair", isi: ["Gula aren", "Susu", "Espresso", "Es batu"], harga: 22000 },
  { id: "kopi-tubruk", kategori: "Kopi", nama: "Kopi Tubruk", ket: "Robusta, ampas ikut", isi: ["Bubuk robusta", "Air panas"], harga: 12000 },
  { id: "americano", kategori: "Kopi", nama: "Americano", ket: "Panas atau es", isi: ["Espresso", "Air"], harga: 18000 },
  { id: "matcha-latte", kategori: "Teh & susu", nama: "Matcha Latte", ket: "Matcha, susu, sedikit manis", isi: ["Matcha", "Susu", "Gula"], harga: 25000 },
  { id: "teh-tarik", kategori: "Teh & susu", nama: "Teh Tarik", ket: "Teh hitam, susu kental manis", isi: ["Teh hitam", "Susu kental manis"], harga: 15000 },
  { id: "pisang-goreng", kategori: "Cemilan", nama: "Pisang Goreng", ket: "Lima potong, gula aren", isi: ["Pisang", "Tepung", "Gula aren"], harga: 14000 },
  { id: "roti-bakar", kategori: "Cemilan", nama: "Roti Bakar Cokelat Keju", ket: "Roti tebal, mentega", isi: ["Roti", "Mentega", "Cokelat", "Keju"], harga: 18000 },
  { id: "nasi-goreng", kategori: "Cemilan", nama: "Nasi Goreng Kampung", ket: "Telur ceplok, kerupuk", isi: ["Nasi", "Telur", "Bumbu ulek", "Kerupuk"], harga: 25000 },
]

export const angka = (n: number) => Math.round(n).toLocaleString("id-ID")
export const rupiah = (n: number) => `Rp ${angka(n)}`
