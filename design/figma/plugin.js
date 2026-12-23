// Ditulis oleh design/figma/buat.mjs. Membangun semua layar sebagai layer Figma asli.
const DATA = /*DATA*/null

const NAMA_WARNA = { "192,175,144": "Kraft", "234,147,48": "Oranye", "0,0,0": "Hitam", "255,255,255": "Putih", "243,234,210": "Krem", "61,56,51": "Abu tua", "166,60,23": "Bata" }
const TEBAL = { 400: "Regular", 600: "SemiBold", 700: "Bold" }
const cat = (c) => ({ type: "SOLID", color: { r: c[0] / 255, g: c[1] / 255, b: c[2] / 255 }, opacity: c[3] })
const gayaCat = {}, gayaTeks = {}, bingkai = {}, sambung = [], hurufAda = {}
let hurufGanti = 0
const RAPAT = { unit: "PERCENT", value: -3 } // pengganti versi rampingnya

async function warnai(node, apa, c) {
  const g = c[3] === 1 && gayaCat[c.slice(0, 3).join()]
  node[apa] = [cat(c)]
  if (g) await (apa === "fills" ? node.setFillStyleIdAsync(g.id) : node.setStrokeStyleIdAsync(g.id))
}
async function huruf(font, tebal) {
  if (font === "Papan Miring") font = "Boogaloo"
  const k = font + tebal
  if (hurufAda[k]) return hurufAda[k]
  for (const f of [{ family: font, style: TEBAL[tebal] || "Regular" }, { family: font, style: tebal === 600 ? "Semi Bold" : "Regular" }, { family: "Inter", style: tebal > 500 ? "Bold" : "Regular" }]) {
    try { await figma.loadFontAsync(f); if (f.family !== font) hurufGanti++; return (hurufAda[k] = f) } catch (e) { /* coba yang berikutnya */ }
  }
  throw new Error("Font tidak ada: " + font)
}
async function tulis(n) {
  const t = figma.createText()
  t.fontName = await huruf(n.font, n.tb)
  t.characters = n.s.join("\n"); t.fontSize = n.u; t.lineHeight = { unit: "PIXELS", value: n.lh }
  if (n.mir) t.letterSpacing = RAPAT
  t.textAlignHorizontal = n.al === "tengah" ? "CENTER" : n.al === "kanan" ? "RIGHT" : "LEFT"
  t.textAutoResize = "WIDTH_AND_HEIGHT"
  if (n.garis) t.textDecoration = "UNDERLINE"
  const k = [n.font, n.tb, Math.round(n.u * 10) / 10, Math.round(n.lh * 10) / 10].join("|")
  if (!gayaTeks[k]) {
    const s = figma.createTextStyle(), jenis = /Papan/.test(n.font) ? "Judul" : /Mono/.test(n.font) ? "Angka" : "Teks"
    s.name = jenis + "/" + Math.round(n.u * 10) / 10 + " " + (TEBAL[n.tb] || n.tb) + " (" + Math.round(n.lh) + ")"
    s.fontName = t.fontName; s.fontSize = n.u; s.lineHeight = t.lineHeight; if (n.mir) s.letterSpacing = RAPAT; gayaTeks[k] = s
  }
  if (!n.garis) await t.setTextStyleIdAsync(gayaTeks[k].id)
  await warnai(t, "fills", n.c)
  t.name = n.s.join(" ").slice(0, 60)
  return t
}
function svg(n, isi, vb) {
  const s = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="' + n.w + '" height="' + n.h + '" viewBox="' + vb + '" fill="none">' + isi + "</svg>")
  s.name = n.n; s.clipsContent = false; s.fills = []
  return s
}
function taruh(node, n, ox, oy) {
  if (!n.rot) { node.x = n.x - ox; node.y = n.y - oy; return }
  const a = (n.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), cx = n.x - ox + n.w / 2, cy = n.y - oy + n.h / 2
  node.relativeTransform = [[c, -s, cx - (c * n.w) / 2 + (s * n.h) / 2], [s, c, cy - (s * n.w) / 2 - (c * n.h) / 2]]
}
// Boogaloo tidak punya versi miring, jadi hurufnya dicondongkan di garis dasarnya.
const MIRING = (10 * Math.PI) / 180
function condong(t, x, y, dasar) {
  const s = Math.sin(MIRING), c = Math.cos(MIRING)
  t.relativeTransform = [[1, -s, x + s * dasar], [0, c, y + (1 - c) * dasar]]
}
async function kotak(n) {
  if (n.sh && !n.f && !n.b) {
    // Bayangan di bawah kertas sobek: bentuk polos yang diburamkan.
    const b = n.sh[0], f = figma.createFrame()
    f.name = "Bayangan"; f.resize(Math.max(1, n.w + 2 * b.sebar), Math.max(1, n.h + 2 * b.sebar)); f.fills = [cat(b.c)]
    f.effects = [{ type: "LAYER_BLUR", radius: b.blur, visible: true }]
    f.setPluginData("geser", [b.x - b.sebar, b.y - b.sebar].join())
    return f
  }
  const f = figma.createFrame()
  f.name = n.n; f.resize(Math.max(n.w, 0.01), Math.max(n.h, 0.01)); f.clipsContent = !!n.potong; f.fills = []
  if (n.f) await warnai(f, "fills", n.f)
  if (n.r) f.cornerRadius = n.r
  if (n.op) f.opacity = n.op
  if (n.b) {
    await warnai(f, "strokes", n.bc)
    f.strokeAlign = "INSIDE"
    f.strokeTopWeight = n.b[0]; f.strokeRightWeight = n.b[1]; f.strokeBottomWeight = n.b[2]; f.strokeLeftWeight = n.b[3]
    const w = Math.max.apply(null, n.b)
    if (n.bg) f.dashPattern = n.bg === "dotted" ? [w, w] : [w * 3, w * 3]
  }
  if (n.sh) f.effects = n.sh.map((b) => ({ type: b.dalam ? "INNER_SHADOW" : "DROP_SHADOW", color: { r: b.c[0] / 255, g: b.c[1] / 255, b: b.c[2] / 255, a: b.c[3] }, offset: { x: b.x, y: b.y }, radius: b.blur, spread: n.f ? b.sebar : 0, visible: true, blendMode: "NORMAL" }))
  return f
}
async function bangun(ns, induk, ox, oy) {
  for (const n of ns) {
    if (n.t === "T" && n.mir) {
      // Satu layer per baris: kalau digabung, baris bawah ikut bergeser ke kiri.
      for (let i = 0; i < n.s.length; i++) {
        const t = await tulis(Object.assign({}, n, { s: [n.s[i]] })); induk.appendChild(t)
        condong(t, (n.al === "tengah" ? (n.x + n.x2) / 2 - t.width / 2 : n.al === "kanan" ? n.x2 - t.width : n.x) - ox, n.y + i * n.lh - oy, n.dasar)
      }
    } else if (n.t === "T") {
      const t = await tulis(n); induk.appendChild(t)
      t.x = (n.al === "tengah" ? (n.x + n.x2) / 2 - t.width / 2 : n.al === "kanan" ? n.x2 - t.width : n.x) - ox; t.y = n.y - oy
    } else if (n.t === "F") {
      const f = await kotak(n); induk.appendChild(f)
      const g = f.getPluginData("geser").split(",").map(Number)
      taruh(f, g.length > 1 ? Object.assign({}, n, { x: n.x + g[0], y: n.y + g[1], w: f.width, h: f.height }) : n, ox, oy)
      if (n.ke) sambung.push([f, n.ke])
      if (n.c) await bangun(n.c, f, n.x, n.y)
    } else {
      const c = n.f || [255, 255, 255, 1]
      const s = n.t === "P" ? svg(n, '<path d="' + n.d + '" fill="rgb(' + c.slice(0, 3) + ')"/>', "0 0 " + n.w + " " + n.h) : svg(n, n.isi, n.vb)
      if (n.op) s.opacity = n.op
      induk.appendChild(s); taruh(s, n, ox, oy)
    }
  }
}
async function judul(s, u, x, y) {
  const t = figma.createText(); t.fontName = await huruf("Boogaloo", 400); t.characters = s; t.fontSize = u; condong(t, x, y, u)
  return t
}

async function utama() {
  const hal = figma.createPage(); hal.name = "Kopi Tuku (konsep tidak resmi)"
  await figma.setCurrentPageAsync(hal)
  for (const k in NAMA_WARNA) { const s = figma.createPaintStyle(); s.name = "Tuku/" + NAMA_WARNA[k]; s.paints = [cat(k.split(",").map(Number).concat(1))]; gayaCat[k] = s }

  await judul("KOPI TUKU: KONSEP TIDAK RESMI", 96, 0, -420)
  const ket = figma.createText(); ket.fontName = await huruf("Plus Jakarta Sans", 400); ket.fontSize = 28; ket.y = -290
  ket.characters = "Proyek portofolio, tidak berafiliasi dengan Toko Kopi Tuku. Angka laporan dan pesanan adalah simulasi."

  const posisi = { Laptop: [0, 0], HP: [0, 0] }
  const tinggi = Math.max.apply(null, DATA.layar.filter((l) => l.n.startsWith("Laptop")).map((l) => l.h))
  posisi.HP[1] = tinggi + 400
  await judul("LAPTOP", 56, 0, -150); await judul("HP", 56, 0, posisi.HP[1] - 150)
  let mulai = null
  for (const l of DATA.layar) {
    figma.notify("Membangun " + l.n, { timeout: 700 })
    const f = figma.createFrame(), p = posisi[l.n.split(" ")[0]]
    f.name = l.n; f.resize(l.w, l.h); f.x = p[0]; f.y = p[1]; f.clipsContent = true
    p[0] += l.w + 120; bingkai[l.n] = f; if (!mulai) mulai = f
    await warnai(f, "fills", l.latar)
    await bangun(l.c, f, 0, 0)
    await new Promise((r) => setTimeout(r, 0))
  }
  for (const pasang of sambung) {
    const tuju = bingkai[pasang[1]]
    if (tuju) await pasang[0].setReactionsAsync([{ trigger: { type: "ON_CLICK" }, actions: [{ type: "NODE", destinationId: tuju.id, navigation: "NAVIGATE", transition: null }] }])
  }
  hal.flowStartingPoints = [{ nodeId: mulai.id, name: "Laptop" }, { nodeId: bingkai["HP Menu"].id, name: "HP" }]

  const yf = posisi.HP[1] + Math.max.apply(null, DATA.layar.filter((l) => l.n.startsWith("HP")).map((l) => l.h)) + 400
  await judul("GAMBAR 3D", 56, 0, yf - 150)
  DATA.figur.forEach((g, i) => {
    const s = svg(g, g.isi, g.vb), k = figma.createComponentFromNode(s)
    k.name = g.n.replace("Gambar 3D: ", "Gambar 3D/"); k.x = (i % 7) * 460; k.y = yf + Math.floor(i / 7) * 380
  })
  figma.viewport.scrollAndZoomIntoView(Object.keys(bingkai).map((k) => bingkai[k]))
  return DATA.layar.length + " layar dan " + DATA.figur.length + " gambar jadi." + (hurufGanti ? " " + hurufGanti + " font diganti Inter karena tidak ada." : "")
}
utama().then((p) => figma.closePlugin(p), (e) => figma.closePlugin("Gagal: " + (e && e.message || e)))
