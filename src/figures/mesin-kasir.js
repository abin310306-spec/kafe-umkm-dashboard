/**
 * Mesin kasir: a till whose drawer slides out under the pointer, coins inside.
 * The slider is how far the drawer comes.
 */
import HL from "@/lib/hairline-kernel"
import { bulat } from "./susun"

const { Cam, facing, fit, hull, open, poly, proj, prism, rings, seg, spring, stepS, mk, pointer, put, register, disposer, solid } = HL
const W = 84, D = 58, H = 18

function mount({ stage, svg, read }, value) {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.75)
  fit(C, [[0, D + 34, 0], [W, D + 34, 0], [W, 0, 0], [0, 0, 74]], 200, 166)
  const P = proj(C), front = facing(C), g = mk("g", {}, svg)
  const at = (pts) => pts.map((p) => P(...p))
  const box = (x0, y0, x1, y1, r, b) => { const pair = rings(x0, y0, x1, y1, r, b), el = solid(g); return Object.assign((z0, z1) => put(el, prism(P, front, pair[0], pair[1], z0, z1)), { el }) }

  box(0, 0, W, D, 4, 1.6)(0, H)
  // The body: low at the front where the keys are, high at the back.
  const side = (x) => [[x, 6, H], [x, D - 6, H], [x, D - 6, H + 9], [x, 24, H + 27], [x, 6, H + 27]]
  mk("path", { class: "sil", d: poly(hull(at(side(8).concat(side(W - 8))))) }, g)
  mk("path", { class: "lo nf", d: open(at([[W - 8, D - 6, H], [W - 8, D - 6, H + 9], [W - 8, 24, H + 27], [W - 8, 6, H + 27]])) + seg(...at([[9, D - 6, H + 9], [W - 8, D - 6, H + 9]])) + seg(...at([[9, 24, H + 27], [W - 8, 24, H + 27]])) }, g)
  const slope = (y) => H + 9 + ((D - 6 - y) / (D - 30)) * 18
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const x = 16 + c * 11, y = 28 + r * 7.4
    mk("path", { class: "nf", d: poly(at([[x, y, slope(y)], [x + 7, y, slope(y)], [x + 7, y + 4.4, slope(y + 4.4)], [x, y + 4.4, slope(y + 4.4)]])) }, g)
  }
  box(38, 11, 46, 17, 2, 0.8)(H + 27, H + 34)
  box(18, 9, 66, 19, 3, 1.4)(H + 34, H + 50)

  const tray = solid(g), rim = mk("path", { class: "nf lo" }, g)
  const coins = [[18, 9], [18, 9], [36, 9], [54, 9], [54, 9], [54, 9]].map(([x], i, all) => ({ x: x + 4, up: all.slice(0, i).filter((q) => q[0] === x).length * 2.6, el: solid(g) }))
  const face = box(3, 0, W - 3, 4, 1.6, 0.8), knob = solid(g)
  const slide = spring(14)
  let reach = value, inside = false, drawn = NaN
  const plate = face.el

  function draw() {
    const e = slide.x
    if (e === drawn) return
    drawn = e
    const [a, b] = rings(6, D - 1, W - 6, D + e, 1.5, 2)
    put(tray, prism(P, front, a, null, 2, H - 4))
    rim.setAttribute("d", poly(b.map((q) => P(q.u, q.v, H - 4))))
    for (const c of coins) put(c.el, prism(P, front, bulat(c.x, D + e - 11, 6), bulat(c.x, D + e - 11, 4.4), H - 6 + c.up, H - 3.6 + c.up))
    const [f, i] = rings(3, D + e, W - 3, D + e + 4, 1.6, 0.8), [k, m] = rings(34, D + e + 4, 50, D + e + 7, 1.4, 0.6)
    put(plate, prism(P, front, f, i, 1, H - 1))
    put(knob, prism(P, front, k, m, 8, 11))
  }
  plate.sil.classList.add("hi")
  const B = register(stage, (dt) => { const moving = stepS(slide, dt); draw(); return moving })
  bag.add(B.unregister)
  const aim = () => { slide.t = inside ? reach : 14; read.textContent = inside ? "laci" : "rest"; B.wake() }
  bag.add(pointer(stage, { move: () => { inside = true; aim() }, leave: () => { inside = false; aim() } }))
  bag.add(() => svg.replaceChildren())
  draw()
  return { set: (v) => { reach = v; aim() }, destroy: bag.dispose }
}

export default {
  name: "mesin-kasir",
  means: "Mesin kasir dengan laci uang yang terbuka saat disorot.",
  rules: [1, 3, 5, 9],
  range: [20, 27, 32],
  tour: [[200, 160], [170, 220], null],
  mount,
}
