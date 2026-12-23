/**
 * Susun: every dish is a stack that comes apart into what goes in it. The
 * part nearest the pointer takes the bright stroke, what sits above it lifts,
 * and its name goes to the read-out. A dish only says what its parts are.
 *
 * A part: { name, at: [x, y, z] its middle at rest, rest: the height it stands at,
 *           lift: how much it rises, make(pen) => (z) => void, or a list of them }
 */
import HL from "@/lib/hairline-kernel"

const { Cam, facing, fit, hull, open, poly, proj, ringAt, rrect, run, seg, spring, stepS, mk, pointer, put, register, disposer, solid, prism, rings } = HL

/** The same shape, dz higher. */
export const naik = (dz, shape) => (z) => shape(z + dz)
export const bulat = (x, y, r) => rrect(x - r, y - r, x + r, y + r, r, 14)

/** What a part draws with. Every shape returns a function of its height. */
function pena(P, S, front, g, bright) {
  const own = (el) => (bright.push(el), el)
  const pen = {
    /** A round solid, r0 wide at the foot and r1 at the top; `lip` insets the crease. */
    cakram(x, y, r0, r1, h, lip = 2) {
      const el = solid(g), foot = bulat(x, y, r0), top = bulat(x, y, r1), inner = lip && bulat(x, y, r1 - lip)
      own(el.sil)
      return (z) => put(el, { sil: poly(hull(ringAt(P, foot, z).concat(ringAt(P, top, z + h)))), crease: inner ? open(ringAt(P, run(inner, front), z + h)) : "" })
    },
    /** An open vessel: the same, with its whole rim showing. */
    wadah(x, y, r0, r1, h, lip = 2) {
      const el = solid(g), rim = own(mk("path", { class: "sil nf" }, g)), foot = bulat(x, y, r0), top = bulat(x, y, r1), inner = bulat(x, y, r1 - lip)
      own(el.sil)
      return (z) => {
        put(el, { sil: poly(hull(ringAt(P, foot, z).concat(ringAt(P, top, z + h)))), crease: poly(ringAt(P, inner, z + h)) })
        rim.setAttribute("d", poly(ringAt(P, top, z + h)))
      }
    },
    balok(x0, y0, x1, y1, r, h, b = 1.6) {
      const el = solid(g), [ring, inner] = rings(x0, y0, x1, y1, r, b)
      own(el.sil)
      return (z) => put(el, prism(P, front, ring, inner, z, z + h))
    },
    /** A dome: rings that close toward the top. */
    kubah(x, y, r, h) {
      const el = own(mk("path", { class: "sil" }, g))
      const slices = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * (Math.PI / 2); return [bulat(x, y, Math.max(0.2, r * Math.cos(a))), h * Math.sin(a)] })
      return (z) => el.setAttribute("d", poly(hull(slices.flatMap(([ring, dz]) => ringAt(P, ring, z + dz)))))
    },
    /** A tube along world points (or a function of height that gives them), one radius for each: a swept ball always projects to a disc. */
    pipa(pts, radii, dim = true) {
      const el = solid(g)
      own(el.sil)
      return (z) => {
        const c = typeof pts === "function" ? pts(z).map((p) => P(...p)) : pts.map((p) => P(p[0], p[1], p[2] + z)), left = [], right = [], shine = []
        const n = c.length
        c.forEach((p, i) => {
          const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
          const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, r = radii[i] * S
          left.push([p[0] + nx * r, p[1] + ny * r]); right.push([p[0] - nx * r, p[1] - ny * r])
          if (i > 0 && i < n - 1) shine.push([p[0] + (ny > 0 ? -nx : nx) * r * 0.45, p[1] - Math.abs(ny) * r * 0.45])
        })
        const cap = (p, from, r) => Array.from({ length: 7 }, (_, k) => { const a = from + ((k + 1) / 8) * Math.PI; return [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)] })
        const angle = (q, p) => Math.atan2(q[1] - p[1], q[0] - p[0])
        const end = cap(c[n - 1], angle(left[n - 1], c[n - 1]) - Math.PI, radii[n - 1] * S).reverse()
        const start = cap(c[0], angle(right[0], c[0]) - Math.PI, radii[0] * S).reverse()
        put(el, { sil: poly(left.concat(end, right.slice().reverse(), start)), crease: dim ? open(shine) : "" })
      }
    },
    /** A flat closed outline with a little thickness. */
    lembar(ring, h, crease) {
      const el = { a: own(mk("path", { class: "sil" }, g)), b: own(mk("path", { class: "sil" }, g)), c: mk("path", { class: "nf lo" }, g) }
      return (z) => {
        el.a.setAttribute("d", poly(ring.map((p) => P(p[0], p[1], z))))
        el.b.setAttribute("d", poly(ring.map((p) => P(p[0], p[1], z + h))))
        if (crease) el.c.setAttribute("d", open(crease.map((p) => P(p[0], p[1], z + h))))
      }
    },
    /** Closed outlines standing in space, painted in order; the last one dim. */
    muka(...faces) {
      const els = faces.map((_, i) => (i < faces.length - 1 ? own(mk("path", { class: "sil" }, g)) : mk("path", { class: "nf lo" }, g)))
      return (z) => faces.forEach((f, i) => els[i].setAttribute("d", poly(f.map((p) => P(p[0], p[1], p[2] + z)))))
    },
    /** Dim marks: pairs of world points. */
    garis(pairs) {
      const el = mk("path", { class: "nf lo" }, g)
      return (z) => el.setAttribute("d", pairs.map(([a, b]) => seg(P(a[0], a[1], a[2] + z), P(b[0], b[1], b[2] + z))).join(""))
    },
    /** A closed shape from any world points, as the outline of them all. */
    selubung(pts, crease) {
      const el = solid(g)
      own(el.sil)
      return (z) => put(el, { sil: poly(hull(pts.map((p) => P(p[0], p[1], p[2] + z)))), crease: crease ? (crease.closed ? poly : open)(crease.map((p) => P(p[0], p[1], p[2] + z))) : "" })
    },
  }
  return pen
}

export function susun({ name, means, S, frame, parts, first, range = [6, 11, 15], tour, rules = [1, 3, 5, 9] }) {
  function mount({ stage, svg, read }, value) {
    const bag = disposer()
    const C = Cam(45, 0.5, S)
    fit(C, frame, 200, 166)
    const P = proj(C), front = facing(C), g = mk("g", {}, svg)
    let gap = value, pick = null

    const all = parts.map((part) => {
      const bright = [], pg = mk("g", {}, g), strokes = [part.make(pena(P, S, front, pg, bright))].flat()
      const rest = part.rest ?? 0
      return { ...part, bright, strokes, rest, sp: spring(rest), drawn: NaN, mid: P(...part.at) }
    })
    const lead = all[first]

    function draw() {
      for (const p of all) {
        if (p.sp.x !== p.drawn) { p.drawn = p.sp.x; for (const s of p.strokes) s(p.drawn) }
        const hi = (pick ?? lead).name === p.name
        for (const el of p.bright) el.classList.toggle("hi", hi)
      }
    }
    const B = register(stage, (dt) => {
      let moving = false
      for (const p of all) if (stepS(p.sp, dt)) moving = true
      draw()
      return moving
    })
    bag.add(B.unregister)

    function aim() {
      for (const p of all) p.sp.t = p.rest + (pick ? gap * (p.lift ?? 0) * (p.at[2] > pick.at[2] ? 1 : p === pick ? 0.6 : 0.25) : 0)
      read.textContent = pick ? pick.name : "rest"
      B.wake()
    }
    // Picking reads the resting middles, which never move.
    bag.add(pointer(stage, {
      move: (q) => { pick = all.reduce((a, b) => (Math.hypot(b.mid[0] - q[0], (b.mid[1] - q[1]) * 1.5) < Math.hypot(a.mid[0] - q[0], (a.mid[1] - q[1]) * 1.5) ? b : a)); aim() },
      leave: () => { pick = null; aim() },
    }))
    bag.add(() => svg.replaceChildren())
    draw()
    return { set: (v) => { gap = v; aim() }, destroy: bag.dispose }
  }
  return { name, means, rules, range, tour, mount }
}
