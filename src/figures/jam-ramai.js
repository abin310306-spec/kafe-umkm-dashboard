/**
 * Jam ramai: one pillar for each hour, as tall as its orders on the chosen
 * day. The value is the day, 0 Monday to 6 Sunday; the busiest hour is lit.
 */
import HL from "@/lib/hairline-kernel"
import { HARI, JAM, PESANAN_JAM } from "../data-laporan"

const { Cam, facing, fit, proj, prism, rings, spring, stepS, mk, pointer, put, register, disposer, solid, poly, ringAt, rrect } = HL
const UNIT = 3.1

function mount({ stage, svg, read }, value) {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.75)
  fit(C, [[-8, 34, 0], [142, 34, 0], [-8, -8, 0], [142, -8, 0], [100, 0, 19 * UNIT]], 200, 166)
  const P = proj(C), front = facing(C), g = mk("g", {}, svg)
  mk("path", { class: "sil", d: poly(ringAt(P, rrect(-8, -8, 142, 34, 6), 0)) }, g)
  let day = value, near = null
  const bars = JAM.map((_, i) => ({ el: solid(g), pair: rings(i * 20, 0, i * 20 + 14, 26, 3, 1.5), sp: spring(PESANAN_JAM[i][day] * UNIT), sx: P(i * 20 + 7, 13, 0)[0], drawn: NaN }))
  const counts = () => PESANAN_JAM.map((r) => r[day])
  const top = () => counts().indexOf(Math.max(...counts()))

  function draw() {
    const lit = near ?? top()
    bars.forEach((b, i) => {
      if (b.sp.x !== b.drawn) { b.drawn = b.sp.x; put(b.el, prism(P, front, b.pair[0], b.pair[1], 0, b.drawn)) }
      b.el.sil.classList.toggle("hi", i === lit)
    })
  }
  const B = register(stage, (dt) => {
    let moving = false
    for (const b of bars) if (stepS(b.sp, dt)) moving = true
    draw()
    return moving
  })
  bag.add(B.unregister)
  function aim() {
    const i = near ?? top()
    bars.forEach((b, k) => { b.sp.t = PESANAN_JAM[k][day] * UNIT })
    read.textContent = `${HARI[day]} jam ${JAM[i]}: ${PESANAN_JAM[i][day]} pesanan`
    B.wake()
  }
  bag.add(pointer(stage, {
    move: (q) => { near = bars.reduce((a, b, i) => (Math.abs(b.sx - q[0]) < Math.abs(bars[a].sx - q[0]) ? i : a), 0); aim() },
    leave: () => { near = null; aim() },
  }))
  bag.add(() => svg.replaceChildren())
  draw()
  aim()
  return { set: (v) => { day = Math.round(v); aim() }, destroy: bag.dispose }
}

export default {
  name: "jam-ramai",
  means: "Tujuh tiang jam buka, setinggi jumlah pesanan di hari yang dipilih.",
  rules: [1, 3, 5, 8],
  range: [0, 5, 6],
  tour: [[110, 150], [200, 180], [270, 200], null],
  mount,
}
