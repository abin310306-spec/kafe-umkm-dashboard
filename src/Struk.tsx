import { Basket } from "@lucasmarkes/hairline/react"

import { Receipt, ReceiptFooter, ReceiptHeader, ReceiptLine, ReceiptLines } from "@/components/ui/receipt"
import { RollingNumber } from "@/components/ui/rolling-number"
import { angka, rupiah } from "./data"
import type { Baris, Keranjang } from "./useKeranjang"

function DaftarBaris({ baris }: { baris: Baris[] }) {
  return (
    <ReceiptLines>
      {baris.map((b) => (
        <div key={b.menu.id}>
          <ReceiptLine qty={b.jumlah} price={angka(b.jumlah * b.menu.harga)}>{b.menu.nama}</ReceiptLine>
          {b.catatan ? <dd className="struk-catatan">{b.catatan}</dd> : null}
        </div>
      ))}
    </ReceiptLines>
  )
}

/** Struk: isinya mengikuti keranjang, lalu jadi bukti setelah dikirim. */
export function Struk({ k, meja }: { k: Keranjang; meja: string }) {
  if (k.status === "terkirim" && k.struk) {
    return (
      <Receipt tilt={false} className="struk">
        <ReceiptHeader><span>Kafe Contoh</span><span>{k.struk.meja}, jam {k.struk.jam}</span></ReceiptHeader>
        <p className="struk-no">Pesanan #{k.struk.no}</p>
        <DaftarBaris baris={k.struk.baris} />
        <p className="total"><span>Total</span><span>{rupiah(k.struk.total)}</span></p>
        <button type="button" className="kirim" onClick={k.mulaiLagi}>Pesan lagi</button>
        <ReceiptFooter>Pesanan contoh, cuma tersimpan di browser ini.</ReceiptFooter>
      </Receipt>
    )
  }

  if (!k.baris.length) {
    return (
      <Receipt tilt={false} className="struk">
        <ReceiptHeader><span>Kafe Contoh</span><span>{meja}</span></ReceiptHeader>
        <Basket className="gambar gambar-keranjang" aria-label="Keranjang kawat yang masih kosong" />
        <p className="kosong"><b>Belum ada pesanan.</b><br />Tekan + di kartu menu.</p>
      </Receipt>
    )
  }

  const mengirim = k.status === "mengirim"
  return (
    <Receipt tilt={false} className="struk">
      <ReceiptHeader><span>Kafe Contoh</span><span>{meja}</span></ReceiptHeader>
      <DaftarBaris baris={k.baris} />
      <p className="total"><span>Total</span><span><RollingNumber value={k.total} format={rupiah} /></span></p>
      {k.status === "gagal" ? <p className="gagal" role="alert">Pesanan belum terkirim. Cek koneksi, lalu kirim lagi.</p> : null}
      <button type="button" className="kirim" aria-disabled={mengirim} onClick={k.kirim}>
        {mengirim ? "Mengirim..." : k.status === "gagal" ? "Kirim lagi" : "Kirim ke kasir"}
      </button>
    </Receipt>
  )
}
