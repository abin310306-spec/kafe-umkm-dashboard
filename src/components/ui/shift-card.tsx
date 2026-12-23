import { useId, useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/**
 * Berangkat dari Shift Card cult-ui (MIT), https://www.cult-ui.com/docs/components/shift-card
 * Diubah: aslinya cuma terbuka lewat kursor. Di sini ada tombolnya, jadi
 * keyboard dan layar sentuh juga bisa, dan isinya tetap terbuka setelah diketuk.
 */
export function ShiftCard({ atas, tengah, judulLaci, laci, bawah, className }: {
  atas: ReactNode
  tengah: ReactNode
  judulLaci: string
  laci: ReactNode
  bawah: ReactNode
  className?: string
}) {
  const [kursor, setKursor] = useState(false)
  const [tahan, setTahan] = useState(false)
  const diam = useReducedMotion()
  const id = useId()
  const buka = kursor || tahan

  return (
    <div className={cn("shift", className)}>
      {atas}
      <div
        className="shift-panggung"
        onPointerEnter={(e) => e.pointerType === "mouse" && setKursor(true)}
        onPointerLeave={() => setKursor(false)}
      >
        {tengah}
        <motion.div className="shift-laci" initial={false} animate={{ height: buka ? "auto" : 48 }} transition={{ duration: diam ? 0 : 0.32, ease: [0.32, 0.72, 0, 1] }}>
          <button type="button" className="shift-tombol" aria-expanded={buka} aria-controls={id} onClick={() => setTahan((t) => !t)}>
            {judulLaci}
          </button>
          <div id={id} inert={!buka} className="shift-isi">{laci}</div>
        </motion.div>
      </div>
      {bawah}
    </div>
  )
}
