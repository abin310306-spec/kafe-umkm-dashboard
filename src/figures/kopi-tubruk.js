/** Kopi tubruk: a lidded glass on its saucer, the grounds settled at the foot. */
import { naik, susun } from "./susun"

const ear = Array.from({ length: 15 }, (_, i) => { const a = -Math.PI / 2 + (i / 14) * Math.PI, u = 18 + 11 * Math.cos(a); return [u, -u, 20 + 11 * Math.sin(a)] })

export default susun({
  name: "kopi-tubruk",
  means: "Kopi tubruk di gelas bertutup, dengan ampas mengendap di dasar.",
  S: 2.2,
  frame: [[-44, 44, 0], [44, -44, 0], [44, 44, 0], [-20, -20, 100]],
  first: 1,
  tour: [[200, 235], [200, 170], [200, 90], null],
  parts: [
    { name: "tatakan", at: [22, 22, 4], make: (p) => [p.wadah(0, 0, 26, 44, 7, 3), naik(3, p.cakram(0, 0, 26, 26, 2, 0))] },
    { name: "ampas kopi", at: [0, 0, 13], rest: 7, lift: 0.4, make: (p) => p.cakram(0, 0, 23, 24.5, 10) },
    { name: "kopi panas", at: [0, 0, 38], rest: 20, lift: 1, make: (p) => [p.pipa(ear, ear.map(() => 2.6), false), p.wadah(0, 0, 25, 28, 38, 2.4)] },
    { name: "tutup gelas", at: [0, 0, 68], rest: 64, lift: 1.5, make: (p) => [p.cakram(0, 0, 31, 31, 3), naik(3, p.cakram(0, 0, 4, 5.5, 6, 1.4))] },
  ],
})
