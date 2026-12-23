/** Pohon layer dari baca.js menjadi satu berkas SVG. */
const rgba = (c, k) => `${k}="rgb(${c.slice(0, 3)})"${c[3] < 1 ? ` ${k}-opacity="${c[3]}"` : ""}`
const aman = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
export const keSvg = (layar) => {
  let id = 0
  const satu = (n) => {
    const putar = n.rot ? ` transform="rotate(${n.rot} ${n.x + n.w / 2} ${n.y + n.h / 2})"` : "", op = n.op ? ` opacity="${n.op}"` : ""
    if (n.t === "T") {
      const x = n.al === "tengah" ? (n.x + n.x2) / 2 : n.al === "kanan" ? n.x2 : n.x, a = { tengah: "middle", kanan: "end", kiri: "start" }[n.al]
      // Judul dicondongkan dari Boogaloo biasa supaya hurufnya tetap ketemu di Figma.
      if (n.mir) return n.s.map((s, i) => `<text font-family="Boogaloo" font-size="${n.u}" text-anchor="${a}" ${rgba(n.c, "fill")} transform="translate(${x} ${(n.y + n.dasar + i * n.lh).toFixed(2)}) skewX(-10) scale(.93 1)">${aman(s)}</text>`).join("")
      return `<text font-family="${n.font}" font-size="${n.u}" font-weight="${n.tb}" text-anchor="${a}" ${rgba(n.c, "fill")}${n.garis ? ' text-decoration="underline"' : ""}${n.tab ? ' style="font-variant-numeric:tabular-nums"' : ""}>${n.s.map((s, i) => `<tspan x="${x}" y="${(n.y + n.dasar + i * n.lh).toFixed(2)}">${aman(s)}</tspan>`).join("")}</text>`
    }
    if (n.t === "S") return `<g${putar}${op}><svg x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" viewBox="${n.vb}" overflow="visible">${n.isi}</svg></g>`
    if (n.t === "P") return `<g${putar}><path transform="translate(${n.x} ${n.y})" d="${n.d}" ${rgba(n.f || [255, 255, 255, 1], "fill")}/></g>`
    let k = ""
    for (const b of n.sh || []) if (!b.dalam) k += `<rect x="${n.x + b.x - b.sebar}" y="${n.y + b.y - b.sebar}" width="${Math.max(0, n.w + 2 * b.sebar)}" height="${Math.max(0, n.h + 2 * b.sebar)}" ${rgba(b.c, "fill")} style="filter:blur(${b.blur / 2}px)"/>`
    if (n.f) k += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}"${n.r ? ` rx="${n.r}"` : ""} ${rgba(n.f, "fill")}/>`
    for (const b of n.sh || []) if (b.dalam) k += `<rect x="${n.x + b.sebar / 2 + (n.b?.[0] || 0)}" y="${n.y + b.sebar / 2 + (n.b?.[0] || 0)}" width="${n.w - b.sebar - 2 * (n.b?.[0] || 0)}" height="${n.h - b.sebar - 2 * (n.b?.[0] || 0)}" rx="${n.r || 0}" fill="none" ${rgba(b.c, "stroke")} stroke-width="${b.sebar}"/>`
    if (n.b) {
      const w = Math.max(...n.b), putus = n.bg === "dotted" ? ` stroke-dasharray="${w} ${w}"` : n.bg === "dashed" ? ` stroke-dasharray="${w * 3} ${w * 3}"` : "", g = `fill="none" ${rgba(n.bc, "stroke")} stroke-width="${w}"${putus}`
      if (n.b.every((v) => v === w)) k += `<rect x="${n.x + w / 2}" y="${n.y + w / 2}" width="${n.w - w}" height="${n.h - w}"${n.r ? ` rx="${n.r - w / 2}"` : ""} ${g}/>`
      else {
        const [a, b, c, d] = n.b, x2 = n.x + n.w, y2 = n.y + n.h
        k += `<path d="${a ? `M${n.x} ${n.y + a / 2}H${x2}` : ""}${b ? `M${x2 - b / 2} ${n.y}V${y2}` : ""}${c ? `M${n.x} ${y2 - c / 2}H${x2}` : ""}${d ? `M${n.x + d / 2} ${n.y}V${y2}` : ""}" ${g}/>`
      }
    }
    const isi = (n.c || []).map(satu).join("")
    if (n.potong && isi) { const i = `p${++id}`; k += `<clipPath id="${i}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}"/></clipPath><g clip-path="url(#${i})">${isi}</g>` } else k += isi
    return putar || op || n.ke ? `<g${putar}${op}>${k}</g>` : k
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${layar.w}" height="${layar.h}" viewBox="0 0 ${layar.w} ${layar.h}"><rect width="100%" height="100%" ${rgba(layar.latar, "fill")}/>${layar.c.map(satu).join("\n")}</svg>`
}
