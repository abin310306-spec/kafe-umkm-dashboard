/** Nasi goreng kampung: a mound of rice under a fried egg, crackers behind it. */
import { naik, susun } from "./susun"

const white = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 2 * Math.PI, r = 20 + 2.6 * Math.sin(3 * a + 0.6) + 1.7 * Math.sin(5 * a + 2); return [r * Math.cos(a), r * Math.sin(a)] })
const grain = [[29, 6, 9], [24, 17, 10], [16, 25, 9], [4, 30, 8], [31, 12, 3], [12, 31, 3], [23, 25, 3], [30, -6, 9], [-6, 30, 9], [20, 22, 14]].map(([x, y, z], i) => [[x, y, z], [x + (i % 2 ? 2.6 : -0.6), y + (i % 2 ? -1.6 : 2.4), z + 1]])
/** A cracker: a wavy disc leaning back on the rice. */
const kerupuk = (cx, cy, r) => {
  const rim = (d) => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 2 * Math.PI, q = (r + 0.9 * Math.sin(8 * a)) * Math.cos(a), w = (r + 0.9 * Math.sin(8 * a)) * Math.sin(a); return [cx + q * Math.SQRT1_2 - w * 0.25 + d, cy - q * Math.SQRT1_2 - w * 0.25 + d, r + w * 0.93] })
  const inner = rim(1.4).map((p, i, all) => { const m = [cx + 1.4, cy + 1.4, r]; return p.map((v, k) => m[k] + (v - m[k]) * 0.62) })
  return [rim(-1), rim(1.4), inner]
}

export default susun({
  name: "nasi-goreng",
  means: "Nasi goreng kampung dengan telur ceplok, kerupuk, dan bumbu ulek.",
  S: 2.2,
  frame: [[-54, 54, 0], [54, -54, 0], [42, 42, 0], [-34, -34, 72]],
  first: 3,
  tour: [[200, 215], [200, 140], [268, 180], null],
  parts: [
    { name: "piring", at: [38, 38, 3], make: (p) => p.wadah(0, 0, 38, 54, 7, 4) },
    { name: "kerupuk", at: [-26, -26, 34], rest: 5, lift: 1.1, make: (p) => [p.muka(...kerupuk(-34, -12, 17)), p.muka(...kerupuk(-14, -32, 19))] },
    { name: "nasi", at: [14, 14, 16], rest: 6, lift: 0.3, make: (p) => [p.kubah(0, 0, 36, 25), p.garis(grain)] },
    { name: "telur", at: [-4, -4, 33], rest: 28, lift: 1.4, make: (p) => [p.lembar(white, 1.8), naik(1.8, p.kubah(2, 1, 8, 6))] },
    { name: "bumbu ulek", at: [30, -30, 14], rest: 6, lift: 0.9, make: (p) => [p.wadah(31, -27, 7, 11, 8, 2), naik(7, p.kubah(31, -27, 8, 5))] },
  ],
})
