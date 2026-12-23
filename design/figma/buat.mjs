/**
 * Membaca aplikasi yang sedang jalan (npm run dev) lalu menulis plugin Figma dan SVG tiap layar.
 *   node design/figma/buat.mjs [folder tangkapan layar]
 */
import { readFileSync, writeFileSync } from "node:fs"
import { chromium } from "playwright-core"
import { keSvg } from "./svg.mjs"

const di = (p) => new URL(p, import.meta.url), U = "http://localhost:5175/?contoh", foto = process.argv[2]
const br = await chromium.launch({ channel: "chrome" }), baca = readFileSync(di("baca.js"), "utf8")
const hasil = {}
const PERAN = (w) => ({ 'nav a[href="#/"]': `${w} Menu`, 'nav a[href="#/kasir"]': `${w} Kasir`, 'nav a[href="#/laporan"]': `${w} Laporan` })

async function rangkai(w, h, awalan, langkah) {
  const c = await br.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", deviceScaleFactor: 1 }), p = await c.newPage()
  p.setDefaultTimeout(8000)
  const ambil = async (nama, tuju = {}, penuh = true) => {
    await p.mouse.move(0, 0)
    await p.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0) })
    if (penuh) { await p.setViewportSize({ width: w, height: h }); await p.setViewportSize({ width: w, height: Math.max(h, await p.evaluate(() => document.documentElement.scrollHeight)) }) }
    await p.waitForTimeout(900)
    await p.evaluate(baca)
    hasil[`${awalan} ${nama}`] = await p.evaluate((t) => window.bacaHalaman(t), { ...PERAN(awalan), ...tuju })
    if (foto) await p.screenshot({ path: `${foto}/${awalan}-${nama.replaceAll(" ", "-")}.png` })
  }
  const buka = async (r, tunggu) => { await p.goto(U + r); await p.waitForSelector(tunggu); await p.waitForTimeout(400) }
  await langkah({ p, ambil, buka, L: (l) => p.getByLabel(l, { exact: true }), B: (n) => p.getByRole("button", { name: n, exact: true }), h })
  await c.close()
}

const laptop = () => rangkai(1280, 900, "Laptop", async ({ p, ambil, buka, L, B }) => {
  const tab = { ".kategori button:nth-child(1)": "Laptop Menu", ".kategori button:nth-child(2)": "Laptop Non-kopi", ".kategori button:nth-child(3)": "Laptop Tukudapan" }
  await buka("#/kasir", ".tiket"); await ambil("Kasir")
  await buka("#/laporan", ".laporan"); await ambil("Laporan")
  await buka("#/", ".daftar"); await ambil("Menu", { ...tab, ".kartu .balik": "Laptop Kartu dibalik" })
  await B("Non-kopi").click(); await ambil("Non-kopi", tab); await B("Kopi").click()
  await L("Isi dan catatan Kopi Hitam Tetangga").click(); await B("Isi dan catatan").click()
  await ambil("Kartu dibalik", { ...tab, ".kartu .balik": "Laptop Menu" })
  await L("Balik ke depan kartu Kopi Hitam Tetangga").click()
  await L("Tambah Es Kopi Susu Tetangga").click(); await B("Tukudapan").click(); await L("Tambah Donat Kampoeng").click(); await L("Tambah Donat Kampoeng").click()
  await ambil("Tukudapan", { ...tab, ".samping .kirim": "Laptop Lacak" })
  await p.context().setOffline(true); await B("Kirim ke kasir").click(); await p.waitForTimeout(900)
  await ambil("Gagal kirim", { ...tab, ".samping .kirim": "Laptop Lacak" })
  await p.context().setOffline(false); await B("Kirim lagi").click(); await p.waitForTimeout(1000)
  await ambil("Lacak", tab)
  await p.evaluate(() => { location.hash = "#/kasir" }); await p.waitForSelector(".tiket")
  for (const a of ["Mulai buat", "Sudah diantar", "Terima bayar"]) { await p.getByRole("button", { name: new RegExp(a + ", pesanan 17") }).click(); await p.waitForTimeout(700) }
  await ambil("Kasir lunas")
})
const hp = () => rangkai(390, 844, "HP", async ({ p, ambil, buka, L, B, h }) => {
  const tab = { ".kategori button:nth-child(1)": "HP Menu", ".kategori button:nth-child(3)": "HP Tukudapan", ".bilah button": "HP Laci pesanan" }
  await buka("#/kasir", ".tiket"); await ambil("Kasir")
  await buka("#/laporan", ".laporan"); await ambil("Laporan")
  await buka("#/", ".daftar"); await ambil("Menu", tab)
  await L("Tambah Es Kopi Susu Tetangga").click(); await B("Tukudapan").click(); await L("Tambah Donat Kampoeng").click(); await L("Tambah Donat Kampoeng").click()
  await ambil("Tukudapan", tab)
  await p.setViewportSize({ width: 390, height: h }); await p.getByRole("button", { name: /Lihat pesanan/ }).click(); await p.waitForTimeout(800)
  await ambil("Laci pesanan", { ".laci .kirim": "HP Lacak", ".laci-tutup": "HP Tukudapan" }, false)
  await p.locator(".laci .kirim").click(); await p.waitForTimeout(1200)
  await ambil("Lacak", { ".laci-tutup": "HP Menu" }, false)
})
await Promise.all([laptop(), hp()])
await br.close()

const urut = ["Laptop Menu", "Laptop Kartu dibalik", "Laptop Non-kopi", "Laptop Tukudapan", "Laptop Gagal kirim", "Laptop Lacak", "Laptop Kasir", "Laptop Kasir lunas", "Laptop Laporan", "HP Menu", "HP Tukudapan", "HP Laci pesanan", "HP Lacak", "HP Kasir", "HP Laporan"]
const layar = urut.map((n) => ({ n, ...hasil[n] }))
// Satu komponen untuk tiap gambar 3D yang muncul, ambil yang paling besar.
const figur = {}
const kumpul = (ns) => { for (const n of ns) { if (n.t === "S" && n.n.startsWith("Gambar 3D") && !(figur[n.n]?.w >= n.w)) figur[n.n] = { n: n.n, w: 400, h: 320, vb: n.vb, isi: n.isi }; if (n.c) kumpul(n.c) } }
for (const l of layar) kumpul(l.c)
for (const l of layar) writeFileSync(di(`svg/${l.n.toLowerCase().replaceAll(" ", "-")}.svg`), keSvg(l))
const data = JSON.stringify({ layar, figur: Object.values(figur) })
writeFileSync(di("plugin/code.js"), readFileSync(di("plugin.js"), "utf8").replace("/*DATA*/null", () => data))
console.log(layar.map((l) => `${l.n} ${l.w}x${l.h}`).join("\n"), `\n${Object.keys(figur).length} gambar, ${Math.round(data.length / 1024)} KB`)
