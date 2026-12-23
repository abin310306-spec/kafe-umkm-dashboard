/** Bolu gula aren: two slices of palm sugar sponge under their topping. */
import { naik, susun } from "./susun"

const pori = [[8, 6], [17, 13], [27, 5], [35, 16], [44, 9], [12, 20], [23, 22], [40, 23], [50, 19], [5, 15], [31, 24], [54, 6]].map(([x, z], i) => [[x - 29, 14.3, z], [x - 29 + 1.8, 14.3, z + (i % 2 ? 0.8 : -0.6)]])

export default susun({
  name: "bolu-gula-aren",
  means: "Dua potong bolu gula aren dengan lapisan atasnya.",
  S: 2.4,
  frame: [[-42, 34, 0], [42, -32, 0], [42, 34, 0], [-30, -30, 50]],
  first: 2,
  tour: [[200, 215], [190, 170], [200, 115], null],
  parts: [
    { name: "piring", at: [40, 32, 2], make: (p) => p.balok(-41, -31, 41, 33, 9, 4, 3) },
    { name: "bolu", at: [0, 16, 16], rest: 4, lift: 0.5, make: (p) => [p.balok(-29, -22, 29, -8, 2.5, 26), p.balok(-29, 0, 29, 14, 2.5, 26), p.garis(pori)] },
    { name: "lapisan atas", at: [0, -4, 34], rest: 31, lift: 1.5, make: (p) => [p.balok(-29.5, -22.5, 29.5, -7.5, 3, 5, 2), p.balok(-29.5, -0.5, 29.5, 14.5, 3, 5, 2), naik(5, p.garis([[[-20, 6, 0], [-9, 8, 0]], [[4, 5, 0], [16, 7, 0]]]))] },
  ],
})
