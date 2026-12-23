/** Es teh remon: iced tea with a slice of lemon and a straw. */
import { naik, susun } from "./susun"

const lingkar = (r, y = 0) => Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * 2 * Math.PI; return [r * Math.cos(a) * Math.SQRT1_2, y - r * Math.cos(a) * Math.SQRT1_2, r * Math.sin(a)] })
const ruas = Array.from({ length: 4 }, (_, i) => { const a = (i / 4) * Math.PI, c = 8.6 * Math.cos(a) * Math.SQRT1_2, s = 8.6 * Math.sin(a); return [[c, -c, s], [-c, c, -s]] })
const geser = (pts, x, y, z) => pts.map((p) => [p[0] + x, p[1] + y, p[2] + z])

export default susun({
  name: "es-teh-remon",
  means: "Es teh remon dengan es batu, seiris lemon, dan sedotan.",
  S: 2.2,
  frame: [[-30, 30, 0], [30, -30, 0], [24, 24, 0], [-20, -20, 104]],
  first: 3,
  tour: [[200, 230], [200, 150], [240, 105], null],
  parts: [
    { name: "teh", at: [0, 0, 26], make: (p) => p.wadah(0, 0, 21, 28, 58) },
    { name: "es batu", at: [-6, 2, 62], rest: 53, lift: 1, make: (p) => [p.balok(-18, -8, -4, 6, 3, 12), p.balok(-4, -19, 10, -5, 3, 10), p.balok(-3, 1, 11, 15, 3, 11)] },
    { name: "sedotan", at: [-14, -8, 90], rest: 60, lift: 1.7, make: (p) => p.pipa([[-6, -6, 0], [-9, -9, 24], [-11, -11, 42]], [2.2, 2.2, 2.2], false) },
    { name: "remon", at: [22, -6, 72], rest: 64, lift: 1.4, make: (p) => [p.muka(geser(lingkar(11.5), 21.5, -5, 4), geser(lingkar(11.5), 22.6, -3.9, 4), geser(lingkar(9), 22.7, -3.8, 4)), naik(4, p.garis(ruas.map((s) => geser(s, 22.7, -3.8, 0))))] },
  ],
})
