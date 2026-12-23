import { lazy, Suspense, useEffect, useRef, useState } from "react"

import { MenuPelanggan } from "./MenuPelanggan"
import { useKeranjang } from "./useKeranjang"

const Kasir = lazy(() => import("./Kasir"))
const Laporan = lazy(() => import("./Laporan"))

const MEJA = "Meja 04"
const LAYAR = [
  { hash: "#/", siapa: "Pelanggan", judul: "Menu meja 04" },
  { hash: "#/kasir", siapa: "Kasir", judul: "Antrean kasir" },
  { hash: "#/laporan", siapa: "Pemilik", judul: "Laporan pemilik" },
]
const layarKini = () => Math.max(0, LAYAR.findIndex((l) => l.hash === location.hash))

/** Tiga layar dari satu sistem. Alamatnya pakai hash supaya jalan di GitHub Pages. */
export function App() {
  const [layar, setLayar] = useState(layarKini)
  const pertama = useRef(true)
  const k = useKeranjang(MEJA)

  useEffect(() => {
    const pindah = () => setLayar(layarKini())
    window.addEventListener("hashchange", pindah)
    return () => window.removeEventListener("hashchange", pindah)
  }, [])

  useEffect(() => {
    document.title = `Kopi Tuku (konsep) · ${LAYAR[layar].judul}`
    if (pertama.current) { pertama.current = false; return }
    window.scrollTo(0, 0)
  }, [layar])

  return (
    <>
      <nav className="peran" aria-label="Lihat sebagai">
        <span className="konsep">Konsep tidak resmi, bukan milik Toko Kopi Tuku</span>
        <ul>
          {LAYAR.map((l, i) => (
            <li key={l.hash}><a href={l.hash} aria-current={i === layar ? "page" : undefined}>{l.siapa}</a></li>
          ))}
        </ul>
      </nav>
      <Suspense fallback={<p className="halaman memuat" role="status">Membuka layar...</p>}>
        {layar === 0 ? <MenuPelanggan k={k} meja={MEJA} /> : layar === 1 ? <Kasir /> : <Laporan />}
      </Suspense>
      <footer className="halaman kaki">Proyek konsep tidak resmi untuk portofolio, tidak berafiliasi dengan Toko Kopi Tuku. Harga dicatat dari daftar pihak ketiga, Desember 2026. Pesanan dan angka laporan adalah simulasi.</footer>
    </>
  )
}
