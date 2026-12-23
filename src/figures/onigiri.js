/** Onigiri tuna mayo: a rice triangle standing in its nori. */
import { susun } from "./susun"

const R = Math.SQRT1_2
const at = (u, v, z) => [R * (u + v), R * (v - u), z]
/** A rounded triangle in the picture plane, scaled about its middle. */
const segitiga = (v, k = 1) => [[-24, 9], [24, 9], [0, 50]].flatMap(([u, z], c) => Array.from({ length: 9 }, (_, i) => { const a = [Math.PI, -Math.PI / 2, Math.PI / 6][c] + (i / 8) * [Math.PI / 2, 2 * Math.PI / 3, 2 * Math.PI / 3][c]; return at((u + 8.5 * Math.cos(a)) * k, v, 23 + (z + 8.5 * Math.sin(a) - 23) * k) }))
const butir = [[-20, 12], [-24, 6], [20, 13], [25, 7], [-14, 27], [13, 28], [-6, 44], [5, 47], [0, 54], [-9, 37], [9, 38]].map(([u, z], i) => [at(u, 10.4, z), at(u + 2, 10.4, z + (i % 2 ? 1.4 : -1))])
const isi = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * Math.PI, r = 7 + 0.8 * Math.sin(4 * a); return at(r * Math.cos(a), 10.6, 33 + r * 0.85 * Math.sin(a)) })

export default susun({
  name: "onigiri",
  means: "Onigiri tuna mayo berdiri dengan selembar nori.",
  S: 2.65,
  frame: [at(-40, 0, 0), at(40, 0, 0), at(0, 26, 0), at(0, 0, 66)],
  first: 3,
  tour: [[200, 230], [240, 190], [200, 120], null],
  parts: [
    { name: "piring", at: at(34, 6, 2), make: (p) => p.wadah(0, 0, 28, 38, 5, 3) },
    { name: "nasi", at: at(-18, 10, 26), rest: 5, lift: 0.5, make: (p) => [p.selubung(segitiga(-10).concat(segitiga(10)), Object.assign(segitiga(10, 0.97), { closed: true })), p.garis(butir)] },
    { name: "tuna mayo", at: at(0, 11, 40), rest: 5, lift: 1.3, make: (p) => p.muka(isi, isi.map((q) => [q[0], q[1], 33 + (q[2] - 33) * 0.5])) },
    { name: "nori", at: at(0, 12, 14), rest: 5, lift: 0.2, make: (p) => p.selubung([at(-11, 11, 0), at(11, 11, 0), at(11, 11, 21), at(-11, 11, 21), at(-11, -11, 0), at(11, -11, 0)], [at(-11, 11, 0.6), at(11, 11, 0.6)]) },
  ],
})
