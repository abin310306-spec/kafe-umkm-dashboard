import { useEffect, useRef, useState } from "react"

import HL from "@/lib/hairline-kernel"

type Figur = {
  name: string
  means: string
  range: number[]
  mount: (host: { stage: HTMLElement; svg: SVGElement; read: HTMLElement }, value: number) => { set: (v: number) => void; destroy: () => void }
}

/** Gambar garis 3D buatan sendiri, di atas mesin Hairline. */
export function Gambar({ figur, diam, nilai, className }: { figur: Figur; diam: string; nilai?: number; className?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const pegangan = useRef<{ set: (v: number) => void } | null>(null)
  const awal = useRef(nilai)
  const [nama, setNama] = useState("rest")

  useEffect(() => {
    const el = stage.current!
    HL.inject(document)
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, el)
    const read = document.createElement("span")
    const pantau = new MutationObserver(() => setNama(read.textContent ?? "rest"))
    pantau.observe(read, { childList: true })
    const pegang = figur.mount({ stage: el, svg, read }, awal.current ?? figur.range[1])
    pegangan.current = pegang
    return () => {
      pantau.disconnect()
      pegang.destroy()
      svg.remove()
    }
  }, [figur])

  useEffect(() => {
    awal.current = nilai
    if (nilai !== undefined) pegangan.current?.set(nilai)
  }, [nilai])

  return (
    <figure className={className}>
      <div ref={stage} data-hairline={figur.name} role="img" aria-label={figur.means} />
      <figcaption aria-hidden="true">{nama === "rest" ? diam : nama}</figcaption>
    </figure>
  )
}
