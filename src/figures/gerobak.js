/**
 * Gerobak: a coffee cart that opens under the pointer. The counter lifts off
 * the cabinet and glasses rise out of it, while the awning lifts off its posts.
 * What stands nearest the pointer takes the bright stroke. The slider is how
 * far the cart opens.
 */
import HL from "@/lib/hairline-kernel"

const {
  Cam, facing, fit, hull, open, poly, prism, proj, ringAt, rings, rrect, run, seg,
  spring, stepS, mk, place, flatDot, pointer, put, register, disposer, solid,
} = HL

const L = 112, W = 54, BASE = 8, TOP = 36, SLAB = 4, POST = 40, RIDGE = 15, OVER = 8

/** A circle standing upright, in the plane of the cart's long side. */
const upright = (cx, y, cz, r, n = 36) =>
  Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), y, cz + r * Math.sin((i / n) * 2 * Math.PI)])
const round = (x, y, r) => rrect(x - r, y - r, x + r, y + r, r, 12)

function mount({ stage, svg, read }, value) {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.4)
  fit(C, [[0, W + 8, -10], [-OVER, W + OVER, TOP], [L + OVER, -OVER, TOP], [L * 0.78, W + 6, -10], [-OVER, W / 2, TOP + SLAB + POST + RIDGE + 38]], 200, 166)
  const P = proj(C), front = facing(C)
  const at = (pts) => pts.map((p) => P(p[0], p[1], p[2]))
  let reach = value, inside = false, near = null

  const g = mk("g", {}, svg)
  const box = (parent, x0, y0, x1, y1, r, b) => {
    const [ring, inner] = rings(x0, y0, x1, y1, r, b), el = solid(parent)
    return (z0, z1) => put(el, prism(P, front, ring, inner, z0, z1))
  }

  // The cabinet: still, so it is drawn once.
  box(g, 0, 0, L, W, 5, 1.6)(BASE, TOP)
  for (const x of [L * 0.27, L * 0.73]) {
    const door = [[x - 19, 14], [x + 19, 14], [x + 19, 30], [x - 19, 30]]
    mk("path", { d: poly(at(door.map(([u, z]) => [u, W, z]))), class: "lo nf" }, g)
    place(flatDot(g, C, 0.9, "dot m"), P(x + (x < L / 2 ? 14 : -14), W, 22))
  }
  for (const y of [8, W - 12]) box(g, L, y, L + 15, y + 4, 1.5, 0.6)(29, 32)
  box(g, L + 13, 4, L + 17, W - 4, 2, 0.8)(28.5, 32.5)
  for (const x of [L * 0.22, L * 0.78]) {
    const rim = upright(x, W + 6, 4, 14), back = upright(x, W + 1, 4, 14)
    mk("path", { d: poly(hull(at(rim.concat(back)))), class: "sil" }, g)
    mk("path", { d: poly(at(upright(x, W + 6, 4, 11.5))), class: "nf" }, g)
    const spokes = upright(x, W + 6, 4, 11.5, 8), hub = P(x, W + 6, 4)
    mk("path", { d: at(spokes).map((s) => seg(hub, s)).join(""), class: "lo nf" }, g)
    mk("path", { d: poly(at(upright(x, W + 6, 4, 2.6))) }, g)
  }

  // Glasses kept in the cabinet: they come up as the counter lifts.
  const kept = []
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) kept.push({ x: 13 + i * 17, y: 17 + j * 20 })
  kept.sort((a, b) => a.x + a.y - b.x - b.y)
  for (const k of kept) { k.foot = round(k.x, k.y, 4); k.rim = round(k.x, k.y, 5.4); k.el = solid(g) }

  const slab = box(g, -4, -4, L + 4, W + 4, 7, 1.6)

  // What stands on the counter, with the posts, painted from the far corner.
  const guides = mk("path", { class: "dash lo nf" }, g)
  const vessel = (x, y, r0, r1, h, lid) => ({ x, y, h, foot: round(x, y, r0), top: round(x, y, r1), lid: lid && round(x, y, r1 + 0.8) })
  const goods = [
    { ...vessel(16, 24, 9, 9, 17, true), name: "toples" },
    { ...vessel(44, 27, 10, 6.5, 15), name: "teko", spout: true },
    { ...vessel(64, 26, 4, 5.4, 11), name: "gelas" },
    { ...vessel(90, 18, 4, 5.4, 11), name: "gelas" },
    { ...vessel(102, 14, 4, 5.4, 11), name: "gelas" },
  ]
  const posts = [[2, 2], [2, W - 2], [L - 2, 2], [L - 2, W - 2]].map(([x, y]) => ({ x, y, post: true }))
  const stand = goods.concat(posts).sort((a, b) => a.x + a.y - b.x - b.y)
  for (const s of stand) {
    s.g = mk("g", {}, g)
    if (s.post) { s.draw = box(s.g, s.x - 1.8, s.y - 1.8, s.x + 1.8, s.y + 1.8, 1.6, 0.6); continue }
    if (s.spout) s.arm = mk("path", { class: "sil" }, s.g)
    s.el = solid(s.g)
    if (s.lid) s.cap = solid(s.g)
    if (s.spout) s.knob = mk("path", { class: "sil" }, s.g)
    s.sp = spring(0)
  }

  const roof = { sil: mk("path", { class: "sil" }, g), fold: mk("path", { class: "nf" }, g), side: mk("path", { class: "sil" }, g), end: mk("path", { class: "sil" }, g), lines: mk("path", { class: "lo nf" }, g) }
  const x0 = -OVER, x1 = L + OVER, y0 = -OVER, y1 = W + OVER

  /** A scalloped fringe hanging from a to b, n scallops long. */
  const fringe = (a, b, z, n) => {
    const pts = [P(a[0], a[1], z), P(b[0], b[1], z)]
    for (let k = n * 6; k >= 0; k--) {
      const t = k / (n * 6)
      pts.push(P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z - 4 - 4.5 * Math.abs(Math.sin(t * n * Math.PI))))
    }
    return poly(pts)
  }

  function drawGlass(el, foot, top, z0, z1) {
    put(el, { sil: poly(hull(ringAt(P, foot, z0).concat(ringAt(P, top, z1)))), crease: poly(ringAt(P, top, z1)) })
  }

  const lift = spring(0.28 * value, { eps: 0.002 })
  let drawn = NaN
  function draw() {
    const e = lift.x, z = TOP + 1 + e * 17, deck = z + SLAB, eave = deck + POST + e * 21
    if (e !== drawn) {
      drawn = e
      for (const k of kept) drawGlass(k.el, k.foot, k.rim, TOP, TOP + 0.5 + e * 12)
      slab(z, deck)
      for (const s of posts) s.draw(deck, deck + POST)
      guides.setAttribute("d", posts.map((s) => seg(P(s.x, s.y, deck + POST), P(s.x, s.y, eave + 6))).join(""))
      const mid = (y0 + y1) / 2, top = eave + RIDGE
      const gable = (x) => [[x, y0, eave], [x, mid, top], [x, y1, eave]]
      roof.sil.setAttribute("d", poly(hull(at(gable(x0).concat(gable(x1))))))
      roof.fold.setAttribute("d", open(at([[x0 + 1.5, mid, top - 1], [x1 - 1, mid, top - 1], [x1 - 1, y1 - 1.5, eave + 0.6]])))
      let lines = ""
      for (let k = 1; k < 8; k++) { const x = x0 + ((x1 - x0) * k) / 8; lines += seg(P(x, mid, top - 1), P(x, y1, eave)) }
      roof.lines.setAttribute("d", lines)
      roof.side.setAttribute("d", fringe([x0, y1], [x1, y1], eave, 8))
      roof.end.setAttribute("d", fringe([x1, y1], [x1, y0], eave, 4))
    }
    for (const s of goods) {
      const b = deck + s.sp.x * 6
      if (s.lid) {
        put(s.el, { sil: poly(hull(ringAt(P, s.foot, b).concat(ringAt(P, s.top, b + s.h)))), crease: "" })
        put(s.cap, prism(P, front, s.lid, round(s.x, s.y, 7), b + s.h + s.sp.x * 4, b + s.h + 3 + s.sp.x * 4))
      } else if (s.spout) {
        put(s.el, { sil: poly(hull(ringAt(P, s.foot, b).concat(ringAt(P, s.top, b + s.h)))), crease: open(ringAt(P, run(round(s.x, s.y, 5.4), front), b + s.h)) })
        s.arm.setAttribute("d", poly(at([[s.x - 6, s.y + 6, b + 4], [s.x - 14, s.y + 14, b + 13], [s.x - 12, s.y + 14, b + 14], [s.x - 5, s.y + 6, b + 9]])))
        s.knob.setAttribute("d", poly(hull(ringAt(P, round(s.x, s.y, 2), b + s.h).concat(ringAt(P, round(s.x, s.y, 2), b + s.h + 3)))))
      } else drawGlass(s.el, s.foot, s.top, b, b + s.h)
      const hi = near ? near === s : !!s.spout
      s.el.sil.classList.toggle("hi", hi)
      if (s.cap) s.cap.sil.classList.toggle("hi", hi)
      if (s.arm) { s.arm.classList.toggle("hi", hi); s.knob.classList.toggle("hi", hi) }
    }
  }

  const B = register(stage, (dt) => {
    let moving = stepS(lift, dt)
    for (const s of goods) if (stepS(s.sp, dt)) moving = true
    draw()
    return moving
  })
  bag.add(B.unregister)

  function aim() {
    lift.t = (inside ? 1 : 0.28) * reach
    for (const s of goods) s.sp.t = near === s ? 1 : 0
    read.textContent = near ? near.name : "rest"
    B.wake()
  }
  // Rest centres on the counter, in screen x: they never move sideways, so a lift cannot drop the pick.
  for (const s of goods) s.sx = P(s.x, s.y, 0)[0]
  bag.add(pointer(stage, {
    move: (p) => { inside = true; near = goods.reduce((a, b) => (Math.abs(b.sx - p[0]) < Math.abs(a.sx - p[0]) ? b : a)); aim() },
    leave: () => { inside = false; near = null; aim() },
  }))
  bag.add(() => svg.replaceChildren())
  draw()

  return { set: (v) => { reach = v; aim() }, destroy: bag.dispose }
}

export default {
  name: "gerobak",
  means: "Gerobak kopi yang terbuka saat disorot.",
  rules: [1, 5, 6, 9],
  range: [0.5, 1, 1.25],
  tour: [[170, 150], [215, 160], [262, 170], null],
  mount,
}
