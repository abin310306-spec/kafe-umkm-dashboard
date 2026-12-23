import { useEffect } from "react"
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react"

/**
 * Dari cult-ui (MIT), https://www.cult-ui.com/docs/components/rolling-number
 * Diubah: ikut setelan "kurangi gerak", dan pembaca layar dapat angka akhirnya saja.
 */
export function RollingNumber({ value, format }: { value: number; format: (value: number) => string }) {
  const diam = useReducedMotion()
  const spring = useSpring(value, { mass: 0.8, stiffness: 110, damping: 19 })
  const tampil = useTransform(spring, (n) => format(Math.round(n)))

  useEffect(() => {
    if (diam) spring.jump(value)
    else spring.set(value)
  }, [spring, value, diam])

  return (
    <>
      <motion.span aria-hidden="true">{tampil}</motion.span>
      <span className="sr-only">{format(value)}</span>
    </>
  )
}
