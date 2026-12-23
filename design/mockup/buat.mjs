/**
 * Mockup dari aplikasi yang sedang jalan (npm run dev), jalankan setelah design/figma/buat.mjs.
 *   node design/mockup/buat.mjs
 */
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"

const U = "http://localhost:5175/?contoh", di = (p) => fileURLToPath(new URL(p, import.meta.url))
const data = JSON.parse(readFileSync(di("../figma/plugin/code.js"), "utf8").match(/^const DATA = (.*)$/m)[1])
const figur = (n) => { const f = data.figur.find((g) => g.n.endsWith(": " + n)); return `<svg viewBox="0 0 400 320" overflow="visible">${f.isi}</svg>` }
const br = await chromium.launch({ channel: "chrome" }), S = {}

async function potret(w, h, skala, langkah) {
  const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: skala, reducedMotion: "reduce", isMobile: w < 500, hasTouch: w < 500 }), p = await c.newPage()
  p.setDefaultTimeout(8000)
  const jepret = async (n) => { await p.waitForTimeout(900); S[n] = "data:image/png;base64," + (await p.screenshot()).toString("base64") }
  const buka = async (r, t) => { await p.goto(U + r); await p.waitForSelector(t) }
  await langkah(p, jepret, buka); await c.close()
}
await Promise.all([
  potret(1280, 800, 2, async (p, jepret, buka) => {
    await buka("#/laporan", ".laporan"); await jepret("laporan")
    await buka("#/kasir", ".tiket"); await jepret("kasir")
  }),
  potret(390, 844, 3, async (p, jepret, buka) => {
    await buka("#/", ".daftar"); await jepret("menu")
    await p.getByLabel("Tambah Es Kopi Susu Tetangga", { exact: true }).tap(); await p.getByRole("button", { name: "Tukudapan", exact: true }).tap()
    const d = p.getByLabel("Tambah Donat Kampoeng", { exact: true }); await d.tap(); await d.tap(); await p.getByLabel("Tambah Onigiri Tuna Mayo", { exact: true }).tap()
    await p.evaluate(() => scrollTo(0, document.querySelector(".kategori").getBoundingClientRect().top + scrollY - 10)); await jepret("tukudapan")
    await p.getByRole("button", { name: /Lihat pesanan/ }).tap(); await p.waitForTimeout(800); await p.locator(".laci .kirim").tap(); await p.waitForTimeout(1200); await jepret("lacak")
  }),
])

const hp = (n, gaya = "") => `<div class="hp" style="${gaya}"><div class="kaca"${n === "menu" ? ' style="background:#000"' : n === "lacak" ? ' style="background:#867a65"' : ""}><img src="${S[n]}"></div></div>`
const laptop = (n, gaya = "") => `<div class="laptop" style="${gaya}"><div class="tutup"><img src="${S[n]}"></div><div class="alas"><i></i></div></div>`
const gbr = (n, gaya) => `<div class="gbr" style="${gaya}">${figur(n)}</div>`
const label = (gaya = "") => `<p class="label" style="${gaya}">Konsep tidak resmi, bukan milik Toko Kopi Tuku</p>`
const CSS = `
*{box-sizing:border-box;margin:0}body{width:var(--w);height:var(--h);position:relative;overflow:hidden;background:var(--bg,#c0af90);color:#000;font-family:"Plus Jakarta Sans"}
h1{position:absolute;font:400 116px/.98 "Papan Miring";text-transform:uppercase}
.label{position:absolute;font:400 20px/1.4 "Sometype Mono"}
.hp{position:absolute;width:390px;padding:12px;background:#000;border-radius:58px;box-shadow:0 2px 3px #3a2c1e40,0 40px 60px -18px #3a2c1e80}
.kaca{border-radius:47px;overflow:hidden;background:#c0af90;padding-top:34px;position:relative}.kaca::before{content:"";position:absolute;top:11px;left:50%;width:92px;height:22px;margin-left:-46px;border-radius:20px;background:#000;box-shadow:0 0 0 1px #2b2b2b}
.hp img{display:block;width:100%}
.laptop{position:absolute;width:1280px}.tutup{padding:18px 18px 22px;background:#000;border-radius:22px 22px 0 0;margin:0 90px}.tutup img{display:block;width:100%;border-radius:4px}
.alas{height:26px;background:#f3ead2;border:2px solid #000;border-radius:4px 4px 20px 20px;box-shadow:0 40px 50px -20px #3a2c1e80}.alas i{display:block;width:180px;height:9px;margin:0 auto;background:#000;border-radius:0 0 10px 10px}
.gbr{position:absolute}.gbr svg{display:block;width:100%}
.meja{position:absolute;background:#ea9330;border:solid #000;border-width:3px 0 0}
.no{position:absolute;font:400 42px/1 "Papan Miring";text-transform:uppercase;text-align:center;width:360px}`
const adegan = {
  "1-laptop-dan-hp": [1920, 1200, `<div class="meja" style="left:0;right:0;top:905px;bottom:0"></div>
    <h1 style="left:96px;top:70px">Satu pesanan, tiga layar</h1>${label("left:100px;top:205px")}
    ${laptop("laporan", "left:120px;top:290px")}${hp("menu", "left:1390px;top:196px;zoom:1")}
    ${gbr("gelas", "left:1090px;top:850px;width:400px")}${gbr("donat-kampoeng", "left:60px;top:890px;width:400px")}`],
  "2-alur-hp": [1920, 1200, `<h1 style="left:96px;top:64px">Pesan dari meja</h1>${label("right:96px;top:112px")}
    ${hp("menu", "left:215px;top:216px")}${hp("tukudapan", "left:765px;top:216px")}${hp("lacak", "left:1315px;top:216px")}
    <p class="no" style="left:230px;top:1136px">Pilih</p><p class="no" style="left:780px;top:1136px">Tambah</p><p class="no" style="left:1330px;top:1136px">Lacak</p>`],
  "3-kasir": [1920, 1200, `<div class="meja" style="left:0;right:0;top:985px;bottom:0;background:#f3ead2"></div>
    <h1 style="left:96px;top:64px">Kasir lihat semua antrean</h1>${label("left:100px;top:196px")}
    ${laptop("kasir", "left:120px;top:290px;zoom:1.08")}${gbr("mesin-kasir", "left:1370px;top:770px;width:560px")}`],
  "4-instagram": [1080, 1350, `<div class="meja" style="left:0;right:0;top:900px;bottom:0"></div><h1 style="left:64px;top:64px;font-size:132px">Kopi Tuku,<br>dari meja</h1>
    ${label("left:68px;bottom:44px")}${hp("menu", "left:560px;top:300px;zoom:1.05")}
    ${gbr("gelas", "left:-90px;top:455px;width:760px")}${gbr("donat-kampoeng", "left:150px;top:930px;width:440px")}`],
  "5-linkedin": [1200, 627, `<div class="meja" style="left:0;right:0;top:500px;bottom:0"></div><h1 style="left:44px;top:34px;font-size:70px">Dari meja ke kasir ke laporan</h1>
    ${label("left:46px;bottom:14px;font-size:16px")}${laptop("laporan", "left:90px;top:250px;zoom:.55")}${hp("menu", "left:1720px;top:240px;zoom:.5")}`],
}
await Promise.all(Object.entries(adegan).map(async ([n, [w, h, isi]]) => {
  const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5 })
  await p.goto(U); await p.waitForSelector(".daftar")
  // Halaman aplikasi dipakai supaya font yang sama sudah termuat.
  await p.evaluate(({ isi, CSS, w, h }) => { document.body.replaceChildren(); document.head.insertAdjacentHTML("beforeend", `<style>${CSS}</style>`); document.body.style.cssText = `--w:${w}px;--h:${h}px`; document.body.innerHTML = isi }, { isi, CSS, w, h })
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())])); await p.waitForTimeout(300)
  await p.screenshot({ path: di(`${n}.png`) }); await p.close()
}))
await br.close()
