/** Donat kampoeng: two sugared rings on a tray. */
import { susun } from "./susun"

const RING = Array.from({ length: 60 }, (_, i) => (i / 60) * 2 * Math.PI)
const torus = (x, y) => RING.flatMap((a) => Array.from({ length: 10 }, (_, k) => { const b = (k / 10) * 2 * Math.PI, r = 18 + 9.5 * Math.cos(b); return [x + r * Math.cos(a), y + r * Math.sin(a), 8 + 8 * Math.sin(b)] }))
const lubang = (x, y, r, z) => RING.map((a) => [x + r * Math.cos(a), y + r * Math.sin(a), z])
const gula = (x, y) => Array.from({ length: 22 }, (_, i) => { const a = i * 2.399, r = 13.5 + ((i * 7) % 11); const q = [x + r * Math.cos(a), y + r * Math.sin(a), 15.6 - Math.abs(r - 18) * 0.28]; return [q, [q[0] + (i % 2 ? 1.5 : -0.2), q[1] + (i % 2 ? -0.4 : 1.5), q[2]]] })
const donat = (p, x, y) => [p.selubung(torus(x, y)), p.muka(lubang(x, y, 9, 13.4), lubang(x + 1.2, y + 1.2, 7.4, 11))]

export default susun({
  name: "donat-kampoeng",
  means: "Dua donat kampoeng bertabur gula halus di atas nampan.",
  S: 2.35,
  frame: [[-48, 32, 0], [48, -32, 0], [46, 32, 0], [-30, -30, 48]],
  first: 2,
  tour: [[200, 220], [170, 170], [220, 130], null],
  parts: [
    { name: "nampan", at: [46, 30, 2], make: (p) => [p.balok(-47, -30, 47, 30, 8, 4, 3)] },
    { name: "donat", at: [-20, 14, 14], rest: 4, lift: 0.6, make: (p) => donat(p, -16, 0) },
    { name: "gula halus", at: [16, -4, 34], rest: 13, lift: 1.4, make: (p) => [...donat(p, 14, 0), p.garis(gula(14, 0))] },
  ],
})
