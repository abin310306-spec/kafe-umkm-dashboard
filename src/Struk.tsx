import { useRef } from "react"
import { Basket, Plug } from "@lucasmarkes/hairline/react"

import { Receipt, ReceiptFooter, ReceiptHeader, ReceiptLine, ReceiptLines } from "@/components/ui/receipt"
import { RollingNumber } from "@/components/ui/rolling-number"
import { angka, rupiah } from "./data"
import { jam, menuDari, TAHAP, type Item, type Pesanan, type Tahap } from "./pesanan"
import { CONTOH } from "./server"
import type { Keranjang } from "./useKeranjang"

export const KATA_TAHAP: Record<Tahap, string> = { baru: "Masuk ke kasir", dibuat: "Lagi dibuat", diantar: "Sudah diantar", lunas: "Lunas" }

export function DaftarItem({ item }: { item: Item[] }) {
  return (
    <ReceiptLines>
      {item.map((i) => (
        <div key={i.id}>
          <ReceiptLine qty={i.jumlah} price={angka(i.jumlah * (i.harga ?? menuDari(i.id)?.harga ?? 0))}>{menuDari(i.id)?.nama ?? "Menu lama"}</ReceiptLine>
          {i.catatan ? <dd className="struk-catatan">{i.catatan}</dd> : null}
        </div>
      ))}
    </ReceiptLines>
  )
}

/** Empat tahap pesanan. Yang sudah lewat dicentang, yang sekarang ditebalkan. */
function Lacak({ tahap }: { tahap: Tahap }) {
  const kini = TAHAP.indexOf(tahap)
  return (
    <ol className="lacak" aria-label="Perjalanan pesanan">
      {TAHAP.map((t, i) => (
        <li key={t} data-keadaan={i < kini || tahap === "lunas" ? "lewat" : i === kini ? "kini" : "nanti"} aria-current={i === kini ? "step" : undefined}>
          {KATA_TAHAP[t]}
        </li>
      ))}
    </ol>
  )
}

type Jaga = (aksi: () => void) => () => void

/** Pesanan yang masih berjalan, dilipat jadi satu baris. */
function Berjalan({ k, jaga, kecuali }: { k: Keranjang; jaga: Jaga; kecuali?: number }) {
  const lain = k.berjalan.filter((p) => p.no !== kecuali)
  if (!lain.length) return null
  return (
    <div className="berjalan">
      {lain.map((p) => (
        <details key={p.no}>
          <summary>Pesanan #{p.no}: {KATA_TAHAP[p.tahap].toLowerCase()}</summary>
          <DaftarItem item={p.item} />
          <Lacak tahap={p.tahap} />
          <Ubah p={p} k={k} jaga={jaga} />
        </details>
      ))}
    </div>
  )
}

function Ubah({ p, k, jaga }: { p: Pesanan; k: Keranjang; jaga: Jaga }) {
  if (p.tahap !== "baru") return null
  return <button type="button" className="balik" onClick={jaga(() => k.ubahPesanan(p.no))}>Ubah pesanan ini</button>
}

function Galat({ k }: { k: Keranjang }) {
  if (!k.galat) return null
  return (
    <div className="gagal" role="alert">
      {k.status === "gagal" ? <Plug className="gambar gambar-colokan" aria-label="Colokan yang lepas dari stopkontak" /> : null}
      <p>{k.galat}</p>
    </div>
  )
}

/** Struk: isinya mengikuti keranjang, lalu jadi pelacak setelah dikirim. */
export function Struk({ k, meja }: { k: Keranjang; meja: string }) {
  const kotak = useRef<HTMLDivElement>(null)
  // Isi struk berganti setelah tombolnya ditekan, jadi fokus dijaga tetap di struk.
  const jaga: Jaga = (aksi) => () => { aksi(); kotak.current?.focus({ preventScroll: true }) }

  return <div ref={kotak} tabIndex={-1} className="struk-kotak">{isi()}</div>

  function isi() {
    if (k.status === "terkirim" && k.struk) {
      const p = k.struk
      return (
        <Receipt tilt={false} className="struk">
          <ReceiptHeader><span>Kopi Tuku</span><span>{p.meja}, jam {jam(p.masuk)}</span></ReceiptHeader>
          <p className="struk-no">Pesanan #{p.no}</p>
          <Lacak tahap={p.tahap} />
          <DaftarItem item={p.item} />
          <p className="total"><span>Total</span><span>{rupiah(p.total)}</span></p>
          <p className="ket">{p.tahap === "lunas" ? "Pembayaran sudah diterima kasir. Makasih!" : "Bayar di kasir setelah pesanan diantar."}</p>
          <button type="button" className="kirim" onClick={jaga(k.mulaiLagi)}>{p.tahap === "lunas" ? "Pesan lagi" : "Tambah pesanan"}</button>
          <Galat k={k} />
          <Ubah p={p} k={k} jaga={jaga} />
          <Berjalan k={k} jaga={jaga} kecuali={p.no} />
          <ReceiptFooter>{CONTOH ? "Konsep tidak resmi. Pesanan cuma tersimpan di browser ini." : "Konsep tidak resmi. Kopinya tidak benar-benar dibuat, jadi jangan bayar."}</ReceiptFooter>
        </Receipt>
      )
    }

    if (!k.baris.length) {
      return (
        <Receipt tilt={false} className="struk">
          <ReceiptHeader><span>Kopi Tuku</span><span>{meja}</span></ReceiptHeader>
          <Basket className="gambar gambar-keranjang" aria-label="Keranjang kawat yang masih kosong" />
          <p className="kosong"><b>{k.berjalan.length ? "Mau nambah?" : "Belum ada pesanan."}</b><br />Tekan + di kartu menu.</p>
          <Galat k={k} />
          <Berjalan k={k} jaga={jaga} />
        </Receipt>
      )
    }

    const mengirim = k.status === "mengirim"
    return (
      <Receipt tilt={false} className="struk">
        <ReceiptHeader><span>Kopi Tuku</span><span>{meja}</span></ReceiptHeader>
        <DaftarItem item={k.baris.map((b) => ({ id: b.menu.id, jumlah: b.jumlah, catatan: b.catatan }))} />
        <p className="total"><span>Total</span><span><RollingNumber value={k.total} format={rupiah} /></span></p>
        <Galat k={k} />
        <button type="button" className="kirim" aria-disabled={mengirim} onClick={jaga(k.kirim)}>
          {mengirim ? "Mengirim..." : k.status === "gagal" ? "Kirim lagi" : "Kirim ke kasir"}
        </button>
        <Berjalan k={k} jaga={jaga} />
      </Receipt>
    )
  }
}
