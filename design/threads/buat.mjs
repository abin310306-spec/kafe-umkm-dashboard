/**
 * Carousel Threads 4:3 mendatar, 2880 x 2160. Jalankan selagi npm run dev menyala.
 *   node design/threads/buat.mjs
 */
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"

const U = "http://localhost:5175/?contoh", di = (p) => fileURLToPath(new URL(p, import.meta.url))
const data = JSON.parse(readFileSync(di("../figma/plugin/code.js"), "utf8").match(/^const DATA = (.*)$/m)[1])
const figur = (n) => `<svg viewBox="0 0 400 320" overflow="visible">${data.figur.find((g) => g.n.endsWith(": " + n)).isi}</svg>`
const br = await chromium.launch({ channel: "chrome" }), S = {}

/** Potret layar asli, sekaligus letak bagian yang mau dijelaskan. */
async function potret(w, h, skala, kerja) {
  const hp = w < 500, c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: skala, reducedMotion: "reduce", isMobile: hp, hasTouch: hp }), p = await c.newPage()
  p.setDefaultTimeout(10_000)
  await kerja(p, async (n, titik = []) => {
    await p.waitForTimeout(900)
    const t = []
    for (const [pilih, x, y] of titik) { const b = await p.locator(pilih).first().boundingBox(); t.push([((b.x + b.width * x) / w) * 100, ((b.y + b.height * y) / h) * 100]) }
    S[n] = { w, h, t, src: "data:image/png;base64," + (await p.screenshot()).toString("base64") }
  })
  await c.close()
}
await potret(390, 844, 3, async (p, jepret) => {
  await p.goto(U + "#/"); await p.waitForSelector(".daftar"); await jepret("menu")
  await p.getByLabel("Tambah Es Kopi Susu Tetangga", { exact: true }).tap()
  await p.evaluate(() => scrollTo(0, document.querySelector(".judul-menu").getBoundingClientRect().top + scrollY - 26))
  await jepret("pilih", [[".kategori", 1.02, -0.1], ['button:has-text("Isi dan catatan")', 1.12, 0.5], [".bilah", 0.97, -0.05]])
  await p.getByLabel("Tambah Kopi Filter Pagi", { exact: true }).tap()
  await p.getByRole("button", { name: /Lihat pesanan/ }).tap(); await p.waitForTimeout(800); await p.locator(".laci .kirim").tap(); await p.waitForTimeout(1200)
  await jepret("lacak", [[".laci .lacak", 0.72, 0.4], [".laci .struk-no", 1.0, 0.5], ['.laci .balik:has-text("Ubah")', 1.15, 0.5]])
})
await potret(1120, 860, 2, async (p, jepret) => {
  await p.goto(U + "#/kasir"); await p.waitForSelector(".tiket"); await p.getByRole("button", { name: /^Mulai buat, pesanan 15/ }).click()
  await jepret("kasir", [[".lajur h2", 0.72, 0.5], ["[data-lama]", 1.32, 0.35], ['.kabar .balik', 1.75, 0.5]])
})
await potret(1180, 1240, 2, async (p, jepret) => {
  await p.goto(U + "#/laporan"); await p.waitForSelector(".laporan")
  await p.evaluate(() => scrollTo(0, 0)); await jepret("laporan", [[".laporan h1", -0.055, 0.17], [".ringkas-kini", 0.96, 0.05], ["g[data-sorot] circle", 6.2, 0.4]])
})

for (const n of ["kasir", "pilih", "lacak"]) S[n + "polos"] = { ...S[n], t: [] }
const titik = (s) => s.t.map(([x, y], i) => `<b class="titik" style="left:${x}%;top:${y}%">${i + 1}</b>`).join("")
const hp = (n, gaya, putar) => `<div class="alat" style="${gaya};transform:${putar}"><div class="hp"><div class="kaca"><img src="${S[n].src}">${titik(S[n])}</div></div></div>`
const layar = (n, gaya, putar) => `<div class="alat" style="${gaya};transform:${putar}"><div class="layar"><img src="${S[n].src}" style="width:${S[n].w}px">${titik(S[n])}</div></div>`
const jelas = (judul, isi, gaya = "") => `<div class="teks" style="${gaya}"><h2>${judul}</h2><ol>${isi.map((t, i) => `<li><b>${i + 1}</b><span>${t}</span></li>`).join("")}</ol></div>`
const KIRI = "perspective(2600px) rotateY(16deg) rotateX(7deg) rotateZ(-5deg)", KANAN = "perspective(2600px) rotateY(-16deg) rotateX(7deg) rotateZ(5deg)"
const LAPTOP = "perspective(3200px) rotateY(-17deg) rotateX(9deg) rotateZ(4deg)"

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1440px;height:1080px;position:relative;overflow:hidden;color:#000;background:#c0af90;font:500 40px/1.28 "Plus Jakarta Sans"}
h1,h2,.nama{font-family:"Papan Miring";font-weight:400;text-transform:uppercase;letter-spacing:0}
h1{font-size:168px;line-height:.93}h2{font-size:96px;line-height:.96}
.pita{position:absolute;left:0;right:0;bottom:0;z-index:9;height:60px;padding:0 64px;display:flex;align-items:center;justify-content:space-between;background:#000;color:#fff;font:400 26px/1 "Sometype Mono"}
.teks{position:absolute;left:64px;top:64px;width:600px}
ol{list-style:none;display:grid;gap:30px;margin-top:44px}li{display:grid;grid-template-columns:60px 1fr;gap:20px;font-weight:600}
li b,.titik{display:grid;place-items:center;width:60px;height:60px;border:3px solid #000;border-radius:50%;background:#ea9330;font:400 36px/1 "Papan Miring"}
.titik{position:absolute;translate:-50% -50%;box-shadow:0 4px 0 #0004}
.layar .titik{width:76px;height:76px;font-size:46px}.hp .titik{width:44px;height:44px;font-size:28px;border-width:2px}
.alat{position:absolute;transform-style:preserve-3d}
.hp{width:414px;padding:12px;background:#000;border-radius:58px;box-shadow:-10px 14px 0 #2a2118,-34px 60px 70px #3a2c1e70}
.kaca{position:relative;border-radius:46px;background:#000}.kaca img{display:block;width:390px;border-radius:46px}
.layar{position:relative;background:#000;padding:16px;border-radius:20px;box-shadow:-12px 16px 0 #2a2118,-40px 70px 80px #3a2c1e70}.layar img{display:block;border-radius:8px}
.layar .titik,.kaca .titik{z-index:2}
.gbr{position:absolute}.gbr svg{display:block;width:100%}`

const TABEL = [["menu", ["id", "nama", "harga", "modal"]], ["item_pesanan", ["pesanan_no", "menu_id", "jumlah", "harga"]], ["pesanan", ["no", "meja", "tahap", "masuk"]]]
const WARNA = [["#c0af90", "Kertas kraft", "#000"], ["#ea9330", "Oranye", "#000"], ["#000000", "Hitam", "#fff"], ["#f3ead2", "Krem", "#000"], ["#a63c17", "Bata", "#fff"]]
const slide = [
  [`<h1 style="position:absolute;left:64px;top:60px">Satu pesanan,<br>tiga layar</h1><p style="position:absolute;left:68px;top:392px;width:520px;font-size:44px;font-weight:600">Konsep sistem pesan buat kafe, dari meja sampai laporan.</p>
    ${layar("kasirpolos", "left:640px;top:440px;zoom:.9", LAPTOP)}${hp("menu", "left:150px;top:590px;zoom:.98", KIRI)}`],
  [jelas("Pesan dari meja", ["Menunya dibagi tiga: kopi, non-kopi, tukudapan.", "Kartunya bisa dibalik buat lihat isi dan nulis catatan.", "Total belanja selalu kelihatan di bawah."], "width:720px;font-size:48px") + hp("pilih", "left:880px;top:52px;zoom:1.02", KANAN), "#ea9330"],
  [hp("lacak", "left:110px;top:52px;zoom:1.02", KIRI) + jelas("Pesanannya bisa dilacak", ["Empat tahap, dari masuk ke kasir sampai lunas.", "Bentuknya struk, jadi langsung kebaca.", "Salah pesan? Bisa diubah selama belum dibuat."], "left:700px;width:680px;font-size:48px")],
  [`<div class="teks" style="width:560px"><h2>Gambarnya cuma garis</h2><p style="margin-top:44px;font-weight:600">Tiap menu digambar 3D pakai kode, bukan foto.</p><p style="margin-top:28px;font-weight:600">Warna bata cuma buat satu bagian yang mau ditonjolkan.</p><p style="margin-top:28px;font-weight:600">Di webnya, gambarnya bergerak waktu disentuh.</p></div>
    ${gbr("toko", 650, 10, 760, -4)}${gbr("gelas", 590, 500, 540, 5)}${gbr("kopi-filter", 940, 510, 520, -5)}`, "#f3ead2"],
  [jelas("Kasir lihat satu antrean", ["Tiga lajur: baru masuk, lagi dibuat, belum bayar.", "Nunggu 10 menit atau lebih langsung ditandai.", "Salah pencet? Tinggal urungkan."], "width:520px") + layar("kasir", "left:640px;top:170px;zoom:.92", LAPTOP)],
  [jelas("Laris belum tentu untung", ["Temuannya jadi judul, grafiknya jadi bukti.", "Uang hari ini masuk langsung dari kasir.", "Kopi Filter paling untung, tapi paling jarang dipesan."], "width:540px") + layar("laporan", "left:700px;top:60px;zoom:.8", LAPTOP), "#ea9330"],
  [`<h2 style="position:absolute;left:64px;top:64px">Warna kertas, huruf papan nama</h2>
    <div style="position:absolute;left:40px;top:300px;display:flex;gap:18px;transform:rotate(-4deg)">${WARNA.map(([w, n, t]) => `<div style="width:260px;height:300px;padding:20px;display:flex;flex-direction:column;justify-content:flex-end;background:${w};color:${t};border:3px solid #000;font-weight:700;font-size:32px;line-height:1.2">${n}<span style="font:400 28px 'Sometype Mono'">${w}</span></div>`).join("")}</div>
    <div style="position:absolute;left:64px;right:64px;top:690px;display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:40px"><div><p class="nama" style="font-size:88px;line-height:1">Es Kopi Susu</p><p>Judul, miring 10 derajat</p></div><div><p style="font:700 64px/88px 'Sometype Mono'">Rp 27.000</p><p>Harga dan label</p></div><div><p style="font-size:64px;line-height:88px;font-weight:700">Halo!</p><p>Teks yang dibaca</p></div></div>`, "#f3ead2"],
  [`<h2 style="position:absolute;left:64px;top:64px">Datanya rapi dari awal</h2>
    <div style="position:absolute;left:30px;top:262px;display:flex;gap:44px;transform:rotate(-4deg)">${TABEL.map(([n, k]) => `<div style="width:432px;background:#fff;border:3px solid #000;box-shadow:-10px 12px 0 #2a2118"><p style="padding:18px 22px;background:#000;color:#fff;font:700 38px/1.1 'Sometype Mono'">${n}</p>${k.map((x) => `<p style="padding:12px 22px;border-top:2px solid #0002;font:400 36px/1.2 'Sometype Mono'${n === "item_pesanan" && x === "harga" ? ";background:#ea9330;font-weight:700" : ""}">${x}</p>`).join("")}</div>`).join("")}</div>
    <div style="position:absolute;left:64px;right:64px;top:720px;display:grid;grid-template-columns:1fr 1fr;gap:56px;font-weight:600"><p>Harga ikut dicatat waktu dibeli, jadi laporan lama nggak berubah kalau harga naik.</p><p>Pakai Supabase. Tiap HP cuma bisa buka pesanannya sendiri.</p></div>`],
  [`<h1 style="position:absolute;left:64px;top:64px;font-size:150px">Lagi cari<br>magang</h1><p style="position:absolute;left:68px;top:384px;width:640px;font-size:48px;font-weight:700">Data Analyst dan UI/UX Designer</p>
    <p style="position:absolute;left:68px;top:560px;width:700px;font-weight:600">Ahmad Rafsan Maynarazbin<br>Sains Informasi<br>UPN Veteran Jakarta</p><p style="position:absolute;left:64px;top:770px;padding:18px 30px;background:#000;color:#fff;font:700 52px/1.2 'Sometype Mono'">rafsan.online</p>
    ${hp("pilihpolos", "left:900px;top:70px;zoom:.86", KIRI)}${hp("lacakpolos", "left:1205px;top:200px;zoom:.86", KIRI)}`, "#ea9330"],
]
function gbr(n, x, y, w, putar) { return `<div class="gbr" style="left:${x}px;top:${y}px;width:${w}px;rotate:${putar}deg">${figur(n)}</div>` }
await Promise.all([0, 1, 2].map(async (lajur) => {
  for (let i = lajur; i < slide.length; i += 3) {
    const [isi, latar = "#c0af90"] = slide[i], p = await br.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 2 })
    // Halaman aplikasi dipakai supaya font yang sama sudah termuat.
    await p.goto(U); await p.waitForSelector(".daftar")
    await p.evaluate(({ isi, CSS, latar, i, n }) => {
      document.querySelectorAll("style,link[rel=stylesheet]").forEach((s) => { if (!s.textContent.includes("@font-face")) s.remove() })
      document.head.insertAdjacentHTML("beforeend", `<style>${CSS}</style>`)
      document.body.style.background = latar
      document.body.innerHTML = isi + `<p class="pita"><span>Konsep tidak resmi, bukan milik Toko Kopi Tuku. Angka simulasi.</span><span>${i + 1}/${n}</span></p>`
    }, { isi, CSS, latar, i, n: slide.length })
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((g) => g.decode())])); await p.waitForTimeout(400)
    await p.screenshot({ path: di(`${i + 1}.png`) }); await p.close()
  }
}))
await br.close()
