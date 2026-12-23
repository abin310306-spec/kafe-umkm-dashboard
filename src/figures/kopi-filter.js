/** Kopi filter: a cone of grounds dripping into a glass server. */
import { naik, susun } from "./susun"

const gagang = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI, u = 20 + 15 * Math.sin(a); return [u * Math.SQRT1_2 + 2, -u * Math.SQRT1_2 + 2, 24 - 13 * Math.cos(a)] })
const alur = Array.from({ length: 11 }, (_, i) => { const a = -0.6 + (i / 10) * 2.77, x = Math.cos(a), y = Math.sin(a); return [[x * 12, y * 12, 5], [x * 27, y * 27, 26]] })

export default susun({
  name: "kopi-filter",
  means: "Kopi filter menetes dari kerucut kertas ke teko kaca.",
  S: 2.05,
  frame: [[-32, 32, 0], [32, -32, 0], [24, 24, 0], [-24, -24, 104]],
  first: 0,
  tour: [[200, 230], [200, 150], [200, 95], null],
  parts: [
    { name: "kopi", at: [0, 0, 14], make: (p) => [p.pipa(gagang, gagang.map(() => 2.3), false), p.cakram(0, 0, 27, 24, 24)] },
    { name: "teko kaca", at: [0, 0, 34], rest: 24, lift: 0.3, make: (p) => p.wadah(0, 0, 24, 17, 18) },
    { name: "corong", at: [0, 0, 62], rest: 47, lift: 1, make: (p) => [p.cakram(0, 0, 24, 24, 3), naik(3, p.cakram(0, 0, 11, 28, 27, 0)), p.garis(alur)] },
    { name: "kertas filter", at: [0, 0, 84], rest: 77, lift: 1.6, make: (p) => [p.wadah(0, 0, 27, 30, 6, 1.5), naik(1, p.cakram(0, 0, 21, 21, 1, 0))] },
  ],
})
