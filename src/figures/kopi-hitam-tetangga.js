/** Kopi hitam tetangga: a paper cup to take away, water under a shot of espresso. */
import { naik, susun } from "./susun"

export default susun({
  name: "kopi-hitam-tetangga",
  means: "Segelas kopi hitam tetangga bertutup, terpisah jadi air dan espresso.",
  S: 2.3,
  frame: [[-28, 28, 0], [28, -28, 0], [22, 22, 0], [-20, -20, 96]],
  first: 1,
  tour: [[200, 230], [200, 160], [200, 85], null],
  parts: [
    { name: "air", at: [0, 0, 20], make: (p) => p.cakram(0, 0, 20, 24, 40) },
    { name: "espresso", at: [0, 0, 56], rest: 43, lift: 1, make: (p) => p.cakram(0, 0, 24.5, 27, 24) },
    { name: "tutup", at: [0, 0, 78], rest: 70, lift: 1.7, make: (p) => [p.cakram(0, 0, 30, 30, 4), naik(4, p.cakram(0, 0, 26, 24, 6, 3)), naik(10, p.garis([[[9, 15, 0], [15, 9, 0]]]))] },
  ],
})
