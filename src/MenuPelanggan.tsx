import { useState } from "react"

import {
  FamilyDrawerAnimatedContent, FamilyDrawerAnimatedWrapper, FamilyDrawerClose, FamilyDrawerContent,
  FamilyDrawerOverlay, FamilyDrawerPortal, FamilyDrawerRoot, FamilyDrawerTitle, FamilyDrawerDescription,
} from "@/components/ui/family-drawer"
import { RollingNumber } from "@/components/ui/rolling-number"
import gerobak from "@/figures/gerobak"
import { ANDALAN, KATEGORI, MENU, rupiah, type Kategori } from "./data"
import { Gambar } from "./Gambar"
import { KartuAndalan, KartuMenu } from "./KartuMenu"
import { Struk } from "./Struk"
import { useKeranjang } from "./useKeranjang"

const MEJA = "Meja 04"

export function MenuPelanggan() {
  const [kategori, setKategori] = useState<Kategori>("Kopi")
  const [laci, setLaci] = useState(false)
  const k = useKeranjang(MEJA)
  const tampil = MENU.filter((m) => m.kategori === kategori)

  const tutup = (buka: boolean) => {
    setLaci(buka)
    if (!buka && k.status === "terkirim") k.mulaiLagi()
  }

  return (
    <div className="halaman">
      <header className="kepala">
        <div>
          <h1>Kafe Contoh</h1>
          <p className="meja">{MEJA}</p>
          <p className="ajakan">Pilih dari sini, kirim ke kasir, tunggu di meja.</p>
        </div>
        <Gambar figur={gerobak} diam="Coba sentuh gerobaknya" className="gambar gambar-gerobak" />
      </header>

      <div className="badan">
        <main>
          <h2 className="sr-only">Menu</h2>
          <div className="kategori" role="group" aria-label="Kategori menu">
            {KATEGORI.map((c) => (
              <button key={c} type="button" aria-pressed={c === kategori} onClick={() => setKategori(c)}>{c}</button>
            ))}
          </div>
          <ul className="daftar">
            {tampil.map((m) => (
              <li key={m.id} className={m.id === ANDALAN ? "li-andalan" : undefined}>
                {m.id === ANDALAN ? <KartuAndalan menu={m} k={k} /> : <KartuMenu menu={m} k={k} />}
              </li>
            ))}
          </ul>
        </main>

        <aside className="samping" aria-label="Pesananmu"><Struk k={k} meja={MEJA} /></aside>
      </div>

      <footer>Proyek konsep pribadi. Nama kafe, menu, harga dan pesanan adalah data contoh.</footer>

      <p className="sr-only" role="status">{k.status === "terkirim" && k.struk ? `Pesanan nomor ${k.struk.no} terkirim.` : ""}</p>

      <FamilyDrawerRoot open={laci} onOpenChange={tutup}>
        <div className="bilah">
          <button type="button" onClick={() => setLaci(true)}>
            <span>{k.porsi ? `Lihat pesanan (${k.porsi})` : "Pesananmu masih kosong"}</span>
            <span className="bilah-total"><RollingNumber value={k.total} format={rupiah} /></span>
          </button>
        </div>
        <FamilyDrawerPortal>
          <FamilyDrawerOverlay />
          <FamilyDrawerContent className="laci">
            <FamilyDrawerAnimatedWrapper className="laci-isi">
              <FamilyDrawerTitle className="laci-judul">Pesananmu</FamilyDrawerTitle>
              <FamilyDrawerDescription className="sr-only">Cek isi pesanan, lalu kirim ke kasir.</FamilyDrawerDescription>
              <FamilyDrawerClose className="laci-tutup">Tutup</FamilyDrawerClose>
              <FamilyDrawerAnimatedContent><Struk k={k} meja={MEJA} /></FamilyDrawerAnimatedContent>
            </FamilyDrawerAnimatedWrapper>
          </FamilyDrawerContent>
        </FamilyDrawerPortal>
      </FamilyDrawerRoot>
    </div>
  )
}
