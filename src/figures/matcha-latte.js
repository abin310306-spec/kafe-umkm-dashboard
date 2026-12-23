/** Matcha latte: a tea bowl of milk and matcha, with the bamboo whisk beside it. */
import { naik, susun } from "./susun"

const X = 41, Y = -41
const tines = Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 4 + (i / 8) * Math.PI, c = Math.cos(a), s = Math.sin(a); return [[X + 13 * c, Y + 13 * s, 1], [X + 8 * c, Y + 8 * s, 21]] })

export default susun({
  name: "matcha-latte",
  means: "Matcha latte di mangkuk teh, dengan pengocok bambu di sebelahnya.",
  S: 2.2,
  frame: [[-40, 40, 0], [52, -52, 0], [28, 28, 0], [-24, -24, 58]],
  first: 1,
  tour: [[155, 205], [155, 140], [262, 170], null],
  parts: [
    { name: "susu", at: [0, 0, 11], make: (p) => [p.cakram(0, 0, 16, 16, 4, 0), naik(4, p.cakram(0, 0, 20, 34, 15))] },
    { name: "matcha", at: [0, 0, 34], rest: 23, lift: 1.4, make: (p) => [p.wadah(0, 0, 35, 40, 17, 3), naik(17, p.garis([[[-12, 8, 0], [2, -8, 0]], [[-4, 14, 0], [10, 0, 0]], [[6, 18, 0], [16, 8, 0]]]))] },
    { name: "pengocok", at: [X, Y, 24], lift: 0.8, make: (p) => [p.cakram(X, Y, 13, 8, 21, 0), p.garis(tines), naik(21, p.cakram(X, Y, 8.5, 8.5, 3, 0)), naik(24, p.cakram(X, Y, 7.5, 7.5, 21, 1.6))] },
  ],
})
