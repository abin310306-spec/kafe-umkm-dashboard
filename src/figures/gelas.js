/**
 * Gelas: a glass of es kopi susu gula aren, taken apart into what goes in it.
 * The pointer picks a layer by height; the stack parts above it and the layer
 * takes the bright stroke. The slider is how wide the stack parts.
 */
import HL from "@/lib/hairline-kernel"

const {
  Cam, facing, fit, hull, open, poly, proj, ringAt, rrect, run, spring, stepS,
  mk, pointer, put, register, disposer, solid, prism, rings,
} = HL

const round = (r) => rrect(-r, -r, r, r, r, 14)
// name, radius at the foot, radius at the top, height
const PARTS = [
  ["gelas", 27, 28, 7],
  ["gula aren", 28, 30, 13],
  ["susu", 30, 33, 24],
  ["espresso", 33, 35, 15],
]

function mount({ stage, svg, read }, value) {
  const bag = disposer()
  const C = Cam(45, 0.5, 2)
  fit(C, [[-26, -26, 100], [26, 26, 0], [-26, 26, 0], [26, -26, 0]], 200, 166)
  const P = proj(C), front = facing(C)
  let gap = value, pick = null

  const g = mk("g", {}, svg)
  let z = 0
  const parts = PARTS.map(([name, r0, r1, h], i) => {
    const part = { name, h, foot: round(r0), top: round(r1), inner: round(r1 - 2), z, el: solid(g), sp: spring(i * 3) }
    z += h
    return part
  })
  const ice = { name: "es batu", z, sp: spring(13), blocks: [[-17, -13], [6, -18], [-8, 5], [13, 8]].map(([x, y], i) => ({ pair: rings(x - 9, y - 9, x + 9, y + 9, 3, 1.4), h: [13, 9, 11, 15][i], el: solid(g) })) }
  const all = parts.concat(ice)

  function draw() {
    for (const p of parts) {
      const b = p.z + p.sp.x
      put(p.el, { sil: poly(hull(ringAt(P, p.foot, b).concat(ringAt(P, p.top, b + p.h)))), crease: open(ringAt(P, run(p.inner, front), b + p.h)) })
    }
    for (const k of ice.blocks) put(k.el, prism(P, front, k.pair[0], k.pair[1], ice.z + ice.sp.x, ice.z + ice.sp.x + k.h))
    const lit = pick ?? parts[1]
    for (const p of parts) p.el.sil.classList.toggle("hi", p === lit)
    for (const k of ice.blocks) k.el.sil.classList.toggle("hi", ice === lit)
  }

  const B = register(stage, (dt) => {
    let moving = false
    for (const p of all) if (stepS(p.sp, dt)) moving = true
    draw()
    return moving
  })
  bag.add(B.unregister)

  function aim() {
    const k = pick ? all.indexOf(pick) : -1
    all.forEach((p, i) => { p.sp.t = k < 0 ? i * 3 + (i === 4 ? 1 : 0) : (i > k ? gap : 0) + (i >= k && k > 0 ? gap * 0.6 : 0) })
    read.textContent = pick ? pick.name : "rest"
    B.wake()
  }
  // Bands on the resting stack, which never moves.
  const bands = all.map((p, i) => P(0, 0, p.z + i * 3 + (p.h ?? 12) / 2)[1] + 24)
  bag.add(pointer(stage, {
    move: (p) => { pick = all[bands.reduce((a, y, i) => (Math.abs(y - p[1]) < Math.abs(bands[a] - p[1]) ? i : a), 0)]; aim() },
    leave: () => { pick = null; aim() },
  }))
  bag.add(() => svg.replaceChildren())
  aim()
  draw()

  return { set: (v) => { gap = v; aim() }, destroy: bag.dispose }
}

export default {
  name: "gelas",
  means: "Segelas es kopi susu, terpisah jadi gula aren, susu, espresso, dan es batu.",
  rules: [1, 3, 5, 9],
  range: [7, 14, 18],
  tour: [[200, 215], [200, 180], [200, 110], null],
  mount,
}
