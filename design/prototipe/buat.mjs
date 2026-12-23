/**
 * Membungkus aplikasi menjadi satu berkas HTML yang bisa dibuka tanpa server.
 *   node design/prototipe/buat.mjs
 */
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { build } from "vite"

// Prototipe selalu pakai pesanan contoh, tidak menyentuh server.
process.env.VITE_SUPABASE_URL = process.env.VITE_SUPABASE_KEY = ""
const di = (p) => new URL(p, import.meta.url)
const { output } = await build({
  root: fileURLToPath(di("../../")), logLevel: "error",
  build: { write: false, assetsInlineLimit: () => true, cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { codeSplitting: false } } },
}).then((h) => (Array.isArray(h) ? h[0] : h))

const potongan = output.filter((o) => o.type === "chunk"), gaya = output.filter((o) => o.fileName.endsWith(".css"))
if (potongan.length !== 1 || gaya.length !== 1) throw new Error(`Harusnya satu js dan satu css, dapat ${potongan.length} dan ${gaya.length}`)
// Semua browser sekarang membaca woff2, jadi salinan woff dibuang.
const css = String(gaya[0].source).replace(/,\s*url\("?data:font\/woff;base64,[^)]*\)\s*format\("?woff"?\)/g, "")
const luar = (css + potongan[0].code).match(/(?:url\(|from\s*|import\()["']?\.{0,2}\/?assets\/[^"')]+/)
if (luar) throw new Error("Masih ada berkas di luar: " + luar[0])

const teks = (s) => JSON.stringify(s).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029")
const hasil = readFileSync(di("kerangka.html"), "utf8").replace("/*JS*/null", () => teks(potongan[0].code)).replace("/*CSS*/null", () => teks(css))
writeFileSync(di("kopi-tuku.html"), hasil)
console.log(`kopi-tuku.html ${Math.round(hasil.length / 1024)} KB`)
