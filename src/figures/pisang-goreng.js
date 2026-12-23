/** Pisang goreng: five fried bananas piled on a plate, palm sugar on the side. */
import { susun } from "./susun"

/** One banana: an arc lying down, thick in the middle, blunt at both ends. */
function pisang(p, cx, cy, turn, z) {
  const pts = [], fat = []
  for (let i = 0; i <= 14; i++) {
    const t = i / 7 - 1, along = 25 * t, bend = 6 * (t * t - 0.4)
    pts.push([cx + along * Math.cos(turn) - bend * Math.sin(turn), cy + along * Math.sin(turn) + bend * Math.cos(turn), z])
    fat.push(7.2 * Math.pow(1 - Math.pow(Math.abs(t), 3) * 0.5, 0.9))
  }
  return p.pipa(pts, fat)
}
const T = Math.PI / 4

export default susun({
  name: "pisang-goreng",
  means: "Lima potong pisang goreng bertumpuk di piring, dengan gula aren.",
  S: 2.25,
  frame: [[-54, 54, 0], [54, -54, 0], [42, 42, 0], [-30, -30, 56]],
  first: 2,
  tour: [[130, 185], [205, 130], [268, 185], null],
  parts: [
    { name: "piring", at: [36, 36, 3], make: (p) => p.wadah(0, 0, 36, 54, 7, 4) },
    { name: "pisang", at: [-12, 14, 14], rest: 12, lift: 0.7, make: (p) => [pisang(p, -21, -9, -T, 0), pisang(p, -8, 6, -T, 0), pisang(p, 6, 20, -T, 0)] },
    { name: "tepung goreng", at: [-6, 6, 30], rest: 25, lift: 1.5, make: (p) => [pisang(p, -14, 2, -T + 0.95, 0), pisang(p, 4, -4, -T + 0.75, 0)] },
    { name: "gula aren", at: [30, -18, 14], rest: 6, lift: 0.9, make: (p) => p.wadah(30, -18, 8, 13, 10, 2) },
  ],
})
