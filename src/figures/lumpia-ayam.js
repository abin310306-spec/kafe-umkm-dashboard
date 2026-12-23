/** Lumpia ayam: three fried rolls, the top one cut so the filling shows. */
import { susun } from "./susun"

const N = 12
const gulung = (y, z, x0, x1) => Array.from({ length: N }, (_, i) => [x0 + ((x1 - x0) * i) / (N - 1), y, z])
const jari = (r) => Array.from({ length: N }, () => r)
const pusar = (x, y, z) => Array.from({ length: 34 }, (_, i) => { const a = i * 0.42, r = 1 + i * 0.17; return [x, y + r * Math.cos(a), z + r * Math.sin(a)] })
const ujung = (x, y, z, r) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * Math.PI; return [x, y + r * Math.cos(a), z + r * Math.sin(a)] })

export default susun({
  name: "lumpia-ayam",
  means: "Tiga lumpia ayam di piring, yang atas kelihatan isinya.",
  S: 2.35,
  frame: [[-46, 40, 0], [46, -40, 0], [40, 40, 0], [-30, -30, 46]],
  first: 2,
  tour: [[200, 220], [180, 180], [210, 130], null],
  parts: [
    { name: "piring", at: [34, 34, 3], make: (p) => p.wadah(0, 0, 36, 48, 6, 3.5) },
    { name: "kulit lumpia", at: [-4, 14, 12], rest: 5, lift: 0.4, make: (p) => [p.pipa(gulung(-9, 8, -30, 30), jari(8)), p.pipa(gulung(10, 8, -30, 30), jari(8))] },
    { name: "isi ayam", at: [14, 0, 30], rest: 5, lift: 1.4, make: (p) => [p.pipa(gulung(0, 22, -28, 27), jari(8)), p.muka(ujung(28, 0, 22, 7.8), pusar(28.2, 0, 22).concat(pusar(28.2, 0, 22).reverse()))] },
  ],
})
