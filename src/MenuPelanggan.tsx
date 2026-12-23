import { useState } from "react"

import {
  FamilyDrawerAnimatedContent, FamilyDrawerAnimatedWrapper, FamilyDrawerClose, FamilyDrawerContent,
  FamilyDrawerOverlay, FamilyDrawerPortal, FamilyDrawerRoot, FamilyDrawerTitle, FamilyDrawerDescription,
} from "@/components/ui/family-drawer"
import { RollingNumber } from "@/components/ui/rolling-number"
import toko from "@/figures/toko"
import { ANDALAN, KATEGORI, MENU, rupiah, type Kategori } from "./data"
import { Gambar } from "./Gambar"
import { KartuAndalan, KartuMenu } from "./KartuMenu"
import { KATA_TAHAP, Struk } from "./Struk"
import type { Keranjang } from "./useKeranjang"

export function MenuPelanggan({ k, meja }: { k: Keranjang; meja: string }) {
  const [kategori, setKategori] = useState<Kategori>("Kopi")
  const [laci, setLaci] = useState(false)
  const akhir = k.berjalan.at(-1)
  const tampil = MENU.filter((m) => m.kategori === kategori)

  const tutup = (buka: boolean) => {
    setLaci(buka)
    if (!buka && k.status === "terkirim") k.mulaiLagi()
  }

  return (
    <div className="halaman">
      <header className="kepala">
        <div>
          <h1 tabIndex={-1}>Kopi Tuku</h1>
          <p className="meja">{meja}</p>
          <p className="ajakan">Halo, Tetangga! Pilih dari sini, kirim ke kasir, tunggu di meja.</p>
        </div>
        <Gambar figur={toko} diam="Coba sentuh tokonya" className="gambar gambar-toko" />
      </header>

      <div className="badan">
        <main>
          <h2 className="judul-menu">Daftar menu</h2>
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

        <aside className="samping" aria-label="Pesananmu"><Struk k={k} meja={meja} /></aside>
      </div>

      <p className="sr-only" role="status">{k.struk ? `Pesanan nomor ${k.struk.no}: ${KATA_TAHAP[k.struk.tahap]}.` : ""}</p>

      <FamilyDrawerRoot open={laci} onOpenChange={tutup}>
        <div className="bilah">
          <button type="button" onClick={() => setLaci(true)}>
            <span>{k.porsi ? `Lihat pesanan (${k.porsi})` : akhir ? `Pesanan #${akhir.no}: ${KATA_TAHAP[akhir.tahap].toLowerCase()}` : "Pesananmu masih kosong"}</span>
            <span className="bilah-total"><RollingNumber value={k.porsi || !akhir ? k.total : akhir.total} format={rupiah} /></span>
          </button>
        </div>
        <FamilyDrawerPortal>
          <FamilyDrawerOverlay />
          <FamilyDrawerContent className="laci">
            <FamilyDrawerAnimatedWrapper className="laci-isi">
              <FamilyDrawerTitle className="laci-judul">Pesananmu</FamilyDrawerTitle>
              <FamilyDrawerDescription className="sr-only">Cek isi pesanan, lalu kirim ke kasir.</FamilyDrawerDescription>
              <FamilyDrawerClose className="laci-tutup">Tutup</FamilyDrawerClose>
              <FamilyDrawerAnimatedContent><Struk k={k} meja={meja} /></FamilyDrawerAnimatedContent>
            </FamilyDrawerAnimatedWrapper>
          </FamilyDrawerContent>
        </FamilyDrawerPortal>
      </FamilyDrawerRoot>
    </div>
  )
}
