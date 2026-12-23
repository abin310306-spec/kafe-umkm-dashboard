/** Teh tarik: the tea falls from a raised mug, and the pull grows under the pointer. */
import { susun } from "./susun"

const R = Math.SQRT1_2
// u runs to the right of the picture, v toward the viewer.
const at = (u, v, z) => [R * (u + v), R * (v - u), z]
const TOP = 47
const axis = [-0.82, 0.42, -0.36], e1 = [0.456, 0.89, 0], e2 = [0.32, -0.164, -0.921]
const ring = (d, r) => Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * 2 * Math.PI, c = r * Math.cos(a), s = r * Math.sin(a)
  return at(34 + axis[0] * d + e1[0] * c + e2[0] * s, axis[1] * d + e1[1] * c + e2[1] * s, axis[2] * d + e2[2] * s)
})
const mouth = Object.assign(ring(34, 14.5), { closed: true })
const lip = [34 + axis[0] * 34 + e2[0] * 13, axis[1] * 34 + e2[1] * 13, axis[2] * 34 + e2[2] * 13]
const REST = 100
const stream = (z) => Array.from({ length: 12 }, (_, i) => {
  const t = i / 11, foot = TOP - 3 + (z - REST) * 0.5, head = z + lip[2]
  return at(lip[0] + (-20 - lip[0]) * Math.sqrt(t), lip[1] * (1 - t), head + (foot - head) * t * t)
})
const ear = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return at(26 - 11 * Math.cos(a), 4, 10 + 13 * Math.sin(a)) })

export default susun({
  name: "teh-tarik",
  means: "Teh tarik yang dituang dari cangkir tinggi ke gelas.",
  S: 1.85,
  frame: [at(-44, 0, 0), at(48, 0, 0), at(-20, 24, 0), at(20, 0, 142)],
  first: 2,
  range: [8, 14, 19],
  tour: [[140, 255], [140, 215], [235, 95], null],
  parts: [
    { name: "susu kental manis", at: at(-20, 0, 6), make: (p) => p.cakram(...at(-20, 0, 0).slice(0, 2), 18, 19, 11) },
    { name: "teh hitam", at: at(-20, 0, 32), rest: 14, lift: 1, make: (p) => p.wadah(...at(-20, 0, 0).slice(0, 2), 19, 22, TOP - 14) },
    { name: "tarikan", at: at(16, 0, 98), rest: REST, lift: 2, make: (p) => [p.pipa(ear, ear.map(() => 2.2), false), p.selubung(ring(0, 12).concat(mouth), mouth), p.pipa(stream, Array.from({ length: 12 }, (_, i) => 3.4 - i * 0.12))] },
  ],
})
