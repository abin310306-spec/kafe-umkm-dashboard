/** Iced earl grey milk tea: a sealed cup, milk settling under the tea. */
import { naik, susun } from "./susun"

const uap = [[-9, 22, 8], [6, 24, 15], [15, 18, 5], [22, 9, 13], [0, 25, 3]].map(([x, y, z]) => [[x, y, z], [x, y, z - 2.6]])

export default susun({
  name: "earl-grey-milk-tea",
  means: "Es teh earl grey dan susu di gelas bersegel.",
  S: 2.3,
  frame: [[-32, 32, 0], [32, -32, 0], [24, 24, 0], [-22, -22, 88]],
  first: 1,
  tour: [[200, 230], [200, 165], [200, 85], null],
  parts: [
    { name: "susu", at: [0, 0, 12], make: (p) => p.cakram(0, 0, 21, 24, 24) },
    { name: "teh earl grey", at: [0, 0, 44], rest: 27, lift: 0.9, make: (p) => [p.cakram(0, 0, 24, 28, 34), p.garis(uap)] },
    { name: "segel", at: [0, 0, 72], rest: 65, lift: 1.7, make: (p) => [p.cakram(0, 0, 33, 33, 2.5, 3), naik(2.6, p.garis([[[8, 14, 0], [14, 8, 0]], [[4, 13, 0], [13, 4, 0]]]))] },
  ],
})
