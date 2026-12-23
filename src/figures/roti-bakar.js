/** Roti bakar: two thick slices on a board, opened to butter, chocolate and cheese. */
import { naik, susun } from "./susun"

const grill = [-15, 0, 15].map((k) => [[-24, k + 9, 0], [24, k - 9, 0]])

export default susun({
  name: "roti-bakar",
  means: "Roti bakar tebal, terpisah jadi mentega, cokelat, dan keju.",
  S: 2.05,
  frame: [[-42, 36, 0], [42, -36, 0], [42, 36, 0], [-30, -28, 84]],
  first: 3,
  tour: [[200, 220], [200, 165], [200, 100], null],
  parts: [
    { name: "talenan", at: [38, 32, 2], make: (p) => p.balok(-42, -36, 42, 36, 6, 4) },
    { name: "roti", at: [0, 0, 11], rest: 5, lift: 0.3, make: (p) => p.balok(-30, -27, 30, 27, 9, 11, 2) },
    { name: "mentega", at: [0, 0, 22], rest: 19, lift: 0.8, make: (p) => p.balok(-24, -21, 24, 21, 7, 3) },
    { name: "cokelat", at: [0, 0, 29], rest: 25, lift: 1.4, make: (p) => p.balok(-29, -26, 29, 26, 9, 4.5) },
    { name: "keju", at: [0, 0, 37], rest: 33, lift: 2, make: (p) => p.balok(-32, -29, 32, 29, 3, 2.4) },
    { name: "roti", at: [0, 0, 48], rest: 39, lift: 2.6, make: (p) => [p.balok(-30, -27, 30, 27, 9, 11, 2), naik(11, p.garis(grill))] },
  ],
})
