import { useRef, useState } from "react"

import { FlipCard, FlipCardBack, FlipCardFront } from "@/components/ui/flip-card"
import { Paper } from "@/components/ui/paper"
import { ShiftCard } from "@/components/ui/shift-card"
import { FIGUR, type IdMenu } from "@/figures"
import { angka, type Menu } from "./data"
import { Gambar } from "./Gambar"
import type { Keranjang } from "./useKeranjang"

function Jumlah({ menu, k }: { menu: Menu; k: Keranjang }) {
  const n = k.jumlah[menu.id] ?? 0
  const kunci = k.status === "mengirim"
  return (
    <div className="jumlah" role="group" aria-label={`Jumlah ${menu.nama}`}>
      <button type="button" aria-label={`Kurangi ${menu.nama}`} aria-disabled={!n || kunci} onClick={() => n && !kunci && k.ubah(menu.id, -1)}>&minus;</button>
      <output>{n}</output>
      <button type="button" aria-label={`Tambah ${menu.nama}`} aria-disabled={n >= 20 || kunci} onClick={() => !kunci && k.ubah(menu.id, 1)}>+</button>
    </div>
  )
}

function Catatan({ menu, k }: { menu: Menu; k: Keranjang }) {
  return (
    <label className="catatan">
      <span>Catatan buat kasir</span>
      <input type="text" maxLength={60} autoComplete="off" placeholder={menu.kategori === "Cemilan" ? "dibungkus terpisah" : "less sugar"} value={k.catatan[menu.id] ?? ""} onChange={(e) => k.tulisCatatan(menu.id, e.target.value)} />
    </label>
  )
}

const Harga = ({ n }: { n: number }) => <span className="harga"><span className="sr-only">Rp </span>{angka(n)}</span>

/** Kartu menu dari kertas: depan nama dan harga, belakang isi dan catatan. */
export function KartuMenu({ menu, k }: { menu: Menu; k: Keranjang }) {
  const [balik, setBalik] = useState(false)
  const depan = useRef<HTMLButtonElement>(null)
  const belakang = useRef<HTMLButtonElement>(null)

  const putar = (ke: boolean) => {
    setBalik(ke)
    // Sisi yang baru belum bisa difokus sampai kartunya mulai berputar.
    let sisa = 20
    const coba = () => {
      const tujuan = (ke ? belakang : depan).current
      const lepas = document.activeElement === document.body || document.activeElement === (ke ? depan : belakang).current
      if (!tujuan || !lepas) return
      tujuan.focus({ preventScroll: true })
      if (document.activeElement !== tujuan && sisa--) setTimeout(coba, 40)
    }
    setTimeout(coba, 40)
  }

  return (
    <FlipCard className="kartu" flipped={balik} trigger={false}>
      <FlipCardFront stock="card" className="muka">
        <div className="muka-atas">
          <h3>{menu.nama}</h3>
          <Harga n={menu.harga} />
        </div>
        <p className="sr-only">{menu.ket}</p>
        <Gambar figur={FIGUR[menu.id as IdMenu]} diam={menu.ket} className="gambar gambar-menu" />
        <div className="muka-bawah">
          <button ref={depan} type="button" className="balik" onClick={() => putar(true)} aria-label={`Isi dan catatan ${menu.nama}`}>Isi dan catatan</button>
          <Jumlah menu={menu} k={k} />
        </div>
      </FlipCardFront>
      <FlipCardBack stock="card" className="muka">
        <p className="isi"><b>Isinya:</b> {menu.isi.join(", ")}</p>
        <Catatan menu={menu} k={k} />
        <div className="muka-bawah">
          <button ref={belakang} type="button" className="balik" onClick={() => putar(false)} aria-label={`Balik ke depan kartu ${menu.nama}`}>Balik kartu</button>
        </div>
      </FlipCardBack>
    </FlipCard>
  )
}

/** Menu yang paling sering dipesan di laporan contoh: gelasnya bisa dibongkar. */
export function KartuAndalan({ menu, k }: { menu: Menu; k: Keranjang }) {
  return (
    <Paper stock="card" tilt={false} className="andalan">
      <ShiftCard
        atas={
          <div className="muka-atas">
            <h3>{menu.nama}</h3>
            <Harga n={menu.harga} />
          </div>
        }
        tengah={<Gambar figur={FIGUR["es-kopi-susu"]} diam="Coba sentuh gelasnya" className="gambar gambar-gelas" />}
        judulLaci="Isi dan catatan"
        laci={
          <>
            <p className="isi">{menu.isi.join(", ")}</p>
            <Catatan menu={menu} k={k} />
          </>
        }
        bawah={
          <div className="muka-bawah">
            <span className="ket">Paling sering dipesan</span>
            <Jumlah menu={menu} k={k} />
          </div>
        }
      />
    </Paper>
  )
}
