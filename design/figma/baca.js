/**
 * Dijalankan di dalam halaman. Membaca DOM yang sedang tampil lalu mengembalikan pohon layer:
 *   F: kotak/bingkai   T: teks   S: gambar SVG   P: bentuk vektor (tepi kertas sobek)
 * Semua koordinat dihitung dari pojok kiri atas halaman.
 */
window.bacaHalaman = (tuju = {}) => {
  const kanvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  const simpanWarna = {}
  const warna = (c) => (simpanWarna[c] ??= (() => {
    kanvas.clearRect(0, 0, 1, 1); kanvas.fillStyle = "#000"; kanvas.fillStyle = c; kanvas.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = kanvas.getImageData(0, 0, 1, 1).data
    return a ? [r, g, b, +(a / 255).toFixed(3)] : null
  })())
  const px = (v) => parseFloat(v) || 0
  const bulat = (n) => Math.round(n * 100) / 100
  const pecah = (s) => s.split(/,(?![^(]*\))/).map((x) => x.trim())
  const bayangan = (s) => s === "none" ? undefined : pecah(s).map((b) => {
    const c = b.match(/^(rgba?\([^)]*\)|color\([^)]*\))/)[0], [x, y, blur, sebar] = b.slice(c.length).trim().split(/\s+/).map(px)
    return { c: warna(c), x, y, blur, sebar, dalam: b.includes("inset") || undefined }
  }).filter((b) => b.c)

  const rapikan = (t) => t.replace(/\s+/g, " ").trim().slice(0, 48)
  const namaKelas = { samping: "Struk samping", badan: "Badan", kepala: "Kepala", peran: "Pindah peran", kategori: "Kategori", daftar: "Daftar menu", papan: "Papan antrean", lajur: "Lajur", tiket: "Tiket", ringkas: "Ringkasan", "lembar-laporan": "Lembar laporan", saran: "Saran", bilah: "Bilah pesanan", laci: "Laci pesanan", struk: "Struk", setoran: "Setoran", jumlah: "Jumlah", lacak: "Lacak pesanan", "muka-atas": "Judul dan harga", "muka-bawah": "Aksi", kaki: "Catatan kaki", halaman: "Halaman", gagal: "Pesan galat", shift: "Kartu andalan" }
  const nama = (e) => {
    if (/^(BUTTON|A)$/.test(e.tagName)) return "Tombol: " + rapikan(e.getAttribute("aria-label") || e.textContent)
    const k = [...e.classList].find((c) => namaKelas[c])
    const j = e.querySelector?.("h3")
    if (e.matches(".kartu, .andalan, .tiket, .saran li") && j) return (e.matches(".tiket") ? "Tiket: " : e.matches(".saran li") ? "Saran: " : "Kartu: ") + rapikan(j.textContent)
    return k && namaKelas[k]
  }

  const kotak = (r, s, e) => {
    const n = { t: "F", x: bulat(r.x), y: bulat(r.y), w: bulat(r.width), h: bulat(r.height) }
    const f = s.display === "table" ? null : warna(s.backgroundColor) || (s.display === "table-cell" ? [255, 255, 255, 1] : null); if (f) n.f = f
    let lebar = ["Top", "Right", "Bottom", "Left"].map((k) => (s[`border${k}Style`] === "none" ? 0 : px(s[`border${k}Width`])))
    if (s.borderCollapse === "collapse" && /table/.test(s.display)) lebar = s.display === "table-cell" ? [e.closest("thead") ? 1 : 0, 1, 1, e.cellIndex ? 0 : 1] : [0, 0, 0, 0]
    const sisi = ["Top", "Right", "Bottom", "Left"][lebar.findIndex((v) => v > 0)]
    if (sisi) {
      const c = warna(s[`border${sisi}Color`])
      if (c) { n.b = lebar; n.bc = c; const g = s[`border${sisi}Style`]; if (g !== "solid") n.bg = g }
    }
    const j = px(s.borderTopLeftRadius); if (j) n.r = s.borderTopLeftRadius.endsWith("%") ? n.w / 2 : Math.min(j, n.w / 2, n.h / 2)
    const sh = bayangan(s.boxShadow); if (sh?.length) n.sh = sh
    const p = s.rotate !== "none" ? px(s.rotate) : 0; if (p) n.rot = p
    if (+s.opacity < 1) n.op = +s.opacity
    n.ada = !!(n.f || n.b || n.sh)
    return n
  }
  const kotakAsli = (e) => {
    const s = getComputedStyle(e)
    if (s.rotate === "none") return e.getBoundingClientRect()
    // Putaran tidak menggeser titik tengah, jadi cukup ukuran aslinya yang dicari.
    const r = e.getBoundingClientRect(), w = e.offsetWidth ?? px(s.width), h = e.offsetHeight ?? px(s.height)
    return new DOMRect(r.x + (r.width - w) / 2, r.y + (r.height - h) / 2, w, h)
  }
  const huruf = (s) => ({ font: s.fontFamily.split(",")[0].replace(/"/g, ""), u: px(s.fontSize), tb: +s.fontWeight, mir: s.fontFamily.includes("Papan Miring") || undefined, c: warna(s.color), garis: s.textDecorationLine.includes("underline") || undefined, tab: s.fontVariantNumeric.includes("tabular") || undefined })
  const naik = (s) => { kanvas.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = kanvas.measureText("x"); return (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 }

  /** Teks langsung milik satu elemen, dipecah persis seperti baris di layar. */
  const teks = (e, s) => {
    const baris = []
    for (const simpul of e.childNodes) {
      if (simpul.nodeType !== 3 || !simpul.data.trim()) { if (simpul.nodeType === 1) baris.push(null); continue }
      const jangkau = document.createRange()
      for (let i = 0; i < simpul.data.length; i++) {
        jangkau.setStart(simpul, i); jangkau.setEnd(simpul, i + 1)
        const r = [...jangkau.getClientRects()].pop()
        const akhir = baris.at(-1)
        if (!r || (!r.width && /\s/.test(simpul.data[i]))) { if (akhir && !/\s$/.test(akhir.s)) akhir.s += " "; continue }
        if (akhir && Math.abs(akhir.y - r.y) < 3) { akhir.s += simpul.data[i]; akhir.x2 = r.right } else baris.push({ s: simpul.data[i], y: r.y, h: r.height, x: r.x, x2: r.right })
      }
    }
    const isi = baris.filter((b) => b && b.s.trim())
    if (!isi.length) return []
    const besar = s.textTransform === "uppercase"
    for (const b of isi) { b.s = b.s.replace(/\s+/g, " ").trimEnd(); if (b.s[0] === " ") b.s = b.s.slice(1); if (besar) b.s = b.s.toUpperCase() }
    const fl = getComputedStyle(e, "::first-letter").textTransform
    if (fl === "uppercase") isi[0].s = isi[0].s[0].toUpperCase() + isi[0].s.slice(1)
    const dasar = huruf(s), lh = s.lineHeight === "normal" ? isi[0].h : px(s.lineHeight), a = naik(s)
    const tengah = (b) => (b.x + b.x2) / 2
    const rata = isi.length > 1 && isi.every((b) => Math.abs(b.x - isi[0].x) < 1.5) ? "kiri"
      : isi.length > 1 && isi.every((b) => Math.abs(tengah(b) - tengah(isi[0])) < 1.5) ? "tengah" : null
    const buat = (bs, al) => ({ t: "T", ...dasar, s: bs.map((b) => b.s), x: bulat(Math.min(...bs.map((b) => b.x))), x2: bulat(Math.max(...bs.map((b) => b.x2))), y: bulat(bs[0].y + bs[0].h / 2 - lh / 2), lh: bulat(lh), dasar: bulat(lh / 2 + a), al })
    if (rata) return [buat(isi, rata)]
    const induk = getComputedStyle(e.parentElement), ujung = induk.display === "flex" && induk.justifyContent === "space-between" && e !== e.parentElement.firstElementChild && e === e.parentElement.lastElementChild
    const al = s.rotate !== "none" ? "tengah" : ujung || e.closest(".total > :last-child") ? "kanan" : /center/.test(s.textAlign) || e.tagName === "BUTTON" ? "tengah" : /right|end/.test(s.textAlign) ? "kanan" : "kiri"
    return isi.map((b) => buat([b], al))
  }

  const gambar = (e) => {
    const r = kotakAsli(e), s0 = getComputedStyle(e), luar = []
    if (!r.width || !r.height) return luar
    const vb = e.viewBox.baseVal, skala = vb?.width ? r.width / vb.width : 1
    const k = e.cloneNode(true), asli = [...e.querySelectorAll("*")], tiru = [...k.querySelectorAll("*")]
    asli.forEach((a, i) => {
      const t = tiru[i], s = getComputedStyle(a)
      if (a.tagName === "text") {
        const q = a.getBoundingClientRect(), h = huruf(s); h.u *= skala; h.c = warna(s.fill)
        if (q.width && a.textContent.trim()) luar.push({ t: "T", ...h, s: [a.textContent], x: bulat(q.x), x2: bulat(q.right), y: bulat(q.y), lh: bulat(q.height), dasar: bulat(q.height * 0.8), al: s.textAnchor === "end" ? "kanan" : s.textAnchor === "middle" ? "tengah" : "kiri" })
        return t.remove()
      }
      if (/^(defs|filter|mask|title|desc|style|clipPath)$/.test(a.tagName) || s.display === "none") return t.remove()
      if (a.closest("defs")) return
      if (!/^(path|circle|line|rect|polyline|polygon|ellipse)$/.test(a.tagName)) { for (const q of [...t.attributes]) if (!/^(transform)$/.test(q.name)) t.removeAttribute(q.name); return }
      if (a.tagName === "path" && !a.getAttribute("d")) return t.remove()
      const f = s.fill === "none" ? null : s.fill.startsWith("url") ? (e.dataset.slot === "tape" ? [226, 217, 192, 0.8] : null) : warna(s.fill), g = s.stroke === "none" ? null : warna(s.stroke), geo = {}
      for (const q of ["d", "cx", "cy", "r", "rx", "ry", "x", "y", "x1", "x2", "y1", "y2", "width", "height", "points", "transform"]) if (t.hasAttribute(q)) geo[q] = t.getAttribute(q)
      if (!f && !g) return t.remove()
      for (const q of [...t.attributes]) t.removeAttribute(q.name)
      for (const q in geo) t.setAttribute(q, geo[q])
      const heks = (c) => "#" + c.slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("")
      t.setAttribute("fill", f ? heks(f) : "none"); if (f && f[3] < 1) t.setAttribute("fill-opacity", f[3])
      if (g) {
        t.setAttribute("stroke", heks(g)); if (g[3] < 1) t.setAttribute("stroke-opacity", g[3])
        t.setAttribute("stroke-width", bulat(px(s.strokeWidth) / (s.vectorEffect === "non-scaling-stroke" ? skala : 1)))
        if (s.strokeLinejoin !== "miter") t.setAttribute("stroke-linejoin", s.strokeLinejoin)
        if (s.strokeLinecap !== "butt") t.setAttribute("stroke-linecap", s.strokeLinecap)
        if (s.strokeDasharray !== "none") t.setAttribute("stroke-dasharray", s.strokeDasharray.replace(/px/g, ""))
      }
      const op = +s.opacity * (+s.strokeOpacity || 1); if (op < 1) t.setAttribute("opacity", bulat(op))
    })
    if (!k.querySelector("path,circle,line,rect,polyline,polygon,ellipse")) return luar
    const kotakV = vb?.width ? `${vb.x} ${vb.y} ${vb.width} ${vb.height}` : `0 0 ${bulat(r.width)} ${bulat(r.height)}`
    const g = e.closest("[data-hairline]")
    luar.unshift({ t: "S", n: g ? "Gambar 3D: " + g.dataset.hairline : e.dataset.slot === "tape" ? "Selotip" : e.closest(".sebar, figure") ? "Grafik" : "Tepi kertas", x: bulat(r.x), y: bulat(r.y), w: bulat(r.width), h: bulat(r.height), vb: kotakV, isi: k.innerHTML.replace(/ xmlns="[^"]*"/g, "").replace(/<g>\s*<\/g>/g, ""), rot: s0.rotate !== "none" ? px(s0.rotate) : undefined, op: +s0.opacity < 1 ? +s0.opacity : undefined })
    return luar
  }

  const semu = (e, ps, r) => {
    const s = getComputedStyle(e, ps)
    if (s.content === "none" || s.content === "normal" || s.display === "none" || s.position !== "absolute") return []
    const p = getComputedStyle(e), q = { x: r.x + px(p.borderLeftWidth) + px(s.left), y: r.y + px(p.borderTopWidth) + px(s.top), width: px(s.width), height: px(s.height) }
    if (s.boxSizing === "content-box") { q.width += px(s.borderLeftWidth) * 2; q.height += px(s.borderTopWidth) * 2 }
    const n = kotak(q, s), isi = s.content.replace(/^"|"$/g, "")
    const luar = n.ada ? [{ ...n, n: "Kertas" }] : []
    if (isi.trim()) { const lh = px(s.lineHeight) || q.height; luar.push({ t: "T", ...huruf(s), s: [isi], x: q.x, x2: q.x + q.width, y: q.y + (q.height - lh) / 2, lh, dasar: lh * 0.78, al: "tengah" }) }
    return luar
  }

  const jalan = (e) => {
    if (e.matches(".sr-only, [inert], script, style, noscript, vite-error-overlay")) return []
    const s = getComputedStyle(e)
    if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return []
    if (e.tagName === "svg") return gambar(e)
    const r = kotakAsli(e), n = kotak(r, s, e), luar = []
    const datar = r.width && r.height
    if (datar && s.clipPath.startsWith("path(")) {
      const d = s.clipPath.match(/path\((?:\w+, )?"(.*)"\)/)[1]
      luar.push({ t: "P", n: "Kertas sobek", d, x: n.x, y: n.y, w: n.w, h: n.h, f: n.f, rot: n.rot })
      n.ada = false
    }
    if (e.dataset.slot === "paper-rules" && datar) {
      // Kertas grafik: garis tiap 16px, lebih tebal tiap 64px.
      const c = warna("rgb(127 163 124 / .45)"), c2 = warna("rgb(127 163 124 / .85)")
      let d = "", d2 = ""
      for (let x = 0; x < n.w; x += 16) x % 64 ? (d += `M${x + 0.5} 0V${n.h}`) : (d2 += `M${x + 0.5} 0V${n.h}`)
      for (let y = 0; y < n.h; y += 16) y % 64 ? (d += `M0 ${y + 0.5}H${n.w}`) : (d2 += `M0 ${y + 0.5}H${n.w}`)
      const g = (dd, w) => `<path d="${dd}" fill="none" stroke="#7fa37c" stroke-opacity="${w[3]}" stroke-width="1"/>`
      return [{ t: "S", n: "Garis kertas grafik", x: n.x, y: n.y, w: n.w, h: n.h, vb: `0 0 ${n.w} ${n.h}`, isi: g(d, c) + g(d2, c2) }]
    }
    const anak = [...semu(e, "::before", r), ...teks(e, s)]
    if (e.tagName === "INPUT" && datar) {
      const ps = getComputedStyle(e, "::placeholder"), h = huruf(s); if (!e.value) h.c = warna(ps.color)
      const lh = h.u * 1.4; if (e.value || e.placeholder) anak.push({ t: "T", ...h, s: [e.value || e.placeholder], x: n.x + px(s.paddingLeft) + px(s.borderLeftWidth), x2: n.x + n.w, y: n.y + (n.h - lh) / 2, lh, dasar: lh / 2 + h.u * 0.36, al: "kiri" })
    }
    for (const a of e.children) anak.push(...jalan(a))
    anak.push(...semu(e, "::after", r))
    if (s.outlineStyle !== "none" && px(s.outlineWidth) && e !== document.activeElement) {
      const w = px(s.outlineWidth), o = px(s.outlineOffset) + w, c = warna(s.outlineColor)
      if (c) anak.push({ t: "F", n: "Garis luar", x: n.x - o, y: n.y - o, w: n.w + 2 * o, h: n.h + 2 * o, b: [w, w, w, w], bc: c, bg: s.outlineStyle === "solid" ? undefined : s.outlineStyle })
    }
    const nm = nama(e), potong = s.overflowX !== "visible" && s.overflowX !== "clip" && datar
    const pindah = Object.entries(tuju).find(([k]) => e.matches(k))?.[1]
    const { ada, ...bersih } = n
    if (datar && e !== document.body && (ada || potong || nm || pindah)) luar.push({ ...bersih, n: nm || (e.tagName === "TD" || e.tagName === "TH" ? "Sel" : e.tagName === "TABLE" ? "Tabel" : "Kotak"), potong: potong || undefined, ke: pindah, c: anak })
    else luar.push(...anak)
    return luar
  }
  return { latar: warna(getComputedStyle(document.body).backgroundColor) || warna(getComputedStyle(document.documentElement).backgroundColor), w: innerWidth, h: innerHeight, c: jalan(document.body) }
}
