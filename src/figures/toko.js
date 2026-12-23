/** Toko: a small neighbourhood coffee shop. The pointer lifts the roof, the awning and the walls off it. */
import { naik, susun } from "./susun"

const seng = Array.from({ length: 14 }, (_, i) => [[-1 + i * 7.5, 61, 0.6], [-1 + i * 7.5, 29, 19.4]])
const kain = (x0, x1) => [[x0, 57, 0], [x1, 57, 0], [x1, 76, -9], [(x0 + x1) / 2, 76.5, -14], [x0, 76, -9]]
const petak = (x0, z0, x1, z1, y = 56.3) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]
const sisi = (y0, z0, y1, z1, x = 96.3) => [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]]

export default susun({
  name: "toko",
  means: "Toko kopi kecil di pojok kampung, atap dan kanopinya terangkat.",
  S: 1.72,
  frame: [[-12, 90, 0], [126, 90, 0], [126, -10, 0], [-10, -10, 70]],
  first: 3,
  range: [6, 12, 17],
  tour: [[200, 230], [200, 160], [200, 90], null],
  parts: [
    { name: "teras", at: [58, 84, 2], make: (p) => p.balok(-10, -8, 124, 88, 4, 3) },
    { name: "dinding", at: [96, 30, 20], rest: 3, lift: 0.3, make: (p) => [p.balok(0, 0, 96, 56, 2, 42), p.muka(sisi(12, 16, 26, 34), sisi(14, 18, 24, 32)), p.muka(sisi(32, 16, 46, 34), sisi(34, 18, 44, 32))] },
    { name: "pintu", at: [20, 57, 14], rest: 3, lift: 0.3, make: (p) => [p.muka(petak(10, 0, 30, 28), petak(13, 9, 27, 25)), p.muka(petak(40, 9, 62, 28), petak(42, 11, 60, 26)), p.muka(petak(64, 9, 86, 28), petak(66, 11, 84, 26))] },
    { name: "kanopi", at: [48, 74, 32], rest: 41, lift: 0.9, make: (p) => Array.from({ length: 8 }, (_, i) => { const x = 2 + i * 11.5, garis = [[x + 2.5, 58, -0.5], [x + 9, 58, -0.5], [x + 9, 75, -8.6], [x + 2.5, 75, -8.6]]; return i % 2 ? p.muka(kain(x, x + 11.5), garis) : p.muka(kain(x, x + 11.5), garis.slice(0, 1)) }) },
    { name: "atap", at: [48, 30, 60], rest: 45, lift: 1.9, make: (p) => [p.selubung([[-7, -7, 0], [103, -7, 0], [-7, 63, 0], [103, 63, 0], [-7, 28, 21], [103, 28, 21]], [[103, 63, 0], [103, 28, 21]]), p.garis(seng)] },
    { name: "bangku", at: [18, 80, 9], rest: 3, lift: 0.5, make: (p) => [p.balok(4, 76, 7, 84, 0.6, 7, 0.6), p.balok(30, 76, 33, 84, 0.6, 7, 0.6), naik(7, p.balok(2, 75, 35, 85, 1, 2, 0.8))] },
    { name: "papan nama", at: [113, 70, 58], rest: 3, lift: 0.7, make: (p) => [p.balok(111.5, 68.5, 114.5, 71.5, 0.8, 44, 0.6), naik(44, p.balok(103, 67, 123, 73, 1.5, 18, 1)), naik(44, p.garis([[[107, 73.2, 12], [119, 73.2, 12]], [[107, 73.2, 8], [115, 73.2, 8]]]))] },
  ],
})
