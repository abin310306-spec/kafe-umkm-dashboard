import { useRef, useState } from "react"

import { Paper } from "@/components/ui/paper"
import { RollingNumber } from "@/components/ui/rolling-number"
import { FIGUR, type IdMenu } from "@/figures"
import mesinKasir from "@/figures/mesin-kasir"
import { rupiah } from "./data"
import { Gambar } from "./Gambar"
import { isiUlangContoh, jam, menitSejak, menuDari, pindahTahap, TAHAP, useAntrean, useSekarang, type Pesanan, type Tahap } from "./pesanan"
import { Masuk } from "./Masuk"
import { CONTOH, keluar, useRuang } from "./server"
import { DaftarItem } from "./Struk"

const LAJUR: { tahap: Tahap; judul: string; aksi: string; kosong: string }[] = [
  { tahap: "baru", judul: "Baru masuk", aksi: "Mulai buat", kosong: "Belum ada pesanan baru." },
  { tahap: "dibuat", judul: "Lagi dibuat", aksi: "Sudah diantar", kosong: "Belum ada yang dibuat." },
  { tahap: "diantar", judul: "Belum bayar", aksi: "Terima bayar", kosong: "Semua meja sudah bayar." },
]
const LAMA = 10

function Tiket({ p, aksi, sekarang, maju }: { p: Pesanan; aksi: string; sekarang: number; maju: (p: Pesanan) => void }) {
  const menit = menitSejak(p.masuk, sekarang)
  const nunggu = p.tahap !== "diantar"
  const pertama = p.item[0]
  return (
    <Paper as="li" stock="receipt" edge={{ top: "perf", bottom: "torn" }} tilt={p.no % 2 ? 0.5 : -0.6} seed={p.no} className="tiket" data-tahap={p.tahap}>
      <div className="tiket-kepala">
        <h3>{p.meja}</h3>
        <span>#{p.no}</span>
      </div>
      {p.tahap === "diantar" ? <DaftarItem item={p.item} /> : (
        <ul className="tiket-item">
          {p.item.map((i) => (
            <li key={i.id}>
              <b>{i.jumlah}x {menuDari(i.id)?.nama}</b>
              {i.catatan ? <span className="tiket-catatan">Catatan: {i.catatan}</span> : null}
              {p.tahap === "dibuat" ? <span className="ket">{menuDari(i.id)?.isi.join(", ")}</span> : null}
            </li>
          ))}
        </ul>
      )}
      {p.tahap === "dibuat" && pertama.id in FIGUR ? <Gambar figur={FIGUR[pertama.id as IdMenu]} diam={menuDari(pertama.id)?.nama ?? ""} className="gambar gambar-tiket" /> : null}
      {p.tahap === "diantar" ? <p className="total"><span>Total</span><span>{rupiah(p.total)}</span></p> : null}
      <p className="waktu" data-lama={nunggu && menit >= LAMA ? "" : undefined}>
        {nunggu ? (menit ? `Menunggu ${menit} menit` : "Baru saja masuk") : `Masuk jam ${jam(p.masuk)}`}
      </p>
      <button type="button" className="kirim" onClick={() => maju(p)} aria-label={`${aksi}, pesanan ${p.no} ${p.meja}`}>{aksi}</button>
    </Paper>
  )
}

export default function Kasir() {
  const { akses } = useRuang()
  return <main className="halaman kasir">{CONTOH || akses === "petugas" ? <Antrean /> : <Masuk judul="Antrean kasir" />}</main>
}

function Antrean() {
  const semua = useAntrean()
  const { putus } = useRuang()
  const sekarang = useSekarang()
  const [terakhir, setTerakhir] = useState<{ no: number; dari: Tahap; ke: Tahap; kata: string } | null>(null)
  const [galat, setGalat] = useState("")
  const tekan = useRef(0)
  const sibuk = useRef(false)
  const kabar = useRef<HTMLParagraphElement>(null)

  const coba = async (f: () => Promise<boolean | void>, no?: number) => {
    if (sibuk.current) return false
    sibuk.current = true
    try {
      if ((await f()) !== false) { setGalat(""); return true }
      setTerakhir(null)
      setGalat(`Pesanan #${no} sudah berubah di layar lain, jadi tidak dipindah.`)
    } catch {
      setGalat(CONTOH ? "Browser menolak menyimpan, jadi tiketnya belum pindah. Coba lagi." : "Server tidak menjawab, jadi tiketnya belum pindah. Coba lagi.")
    } finally {
      sibuk.current = false
    }
    return false
  }

  const maju = async (p: Pesanan) => {
    // Klik ganda jangan sampai kena tiket berikutnya yang naik ke tempat yang sama.
    if (Date.now() - tekan.current < 400) return
    tekan.current = Date.now()
    const i = TAHAP.indexOf(p.tahap), ke = TAHAP[i + 1]
    kabar.current?.focus({ preventScroll: true })
    if (!await coba(() => pindahTahap(p.no, p.tahap, ke), p.no)) return
    setTerakhir({ no: p.no, dari: p.tahap, ke, kata: i === 2 ? `Pesanan #${p.no} lunas.` : `Pesanan #${p.no} pindah ke ${LAJUR[i + 1].judul}.` })
    // Tiketnya pindah lajur, jadi fokus dititipkan ke kabar yang memuat tombol Urungkan.
  }
  const urungkan = async () => {
    if (!terakhir || !await coba(() => pindahTahap(terakhir.no, terakhir.ke, terakhir.dari), terakhir.no)) return
    setTerakhir(null)
    kabar.current?.focus({ preventScroll: true })
  }

  const hariIni = new Date(sekarang).toDateString()
  const lunas = semua.filter((p) => p.tahap === "lunas" && new Date(p.diubah).toDateString() === hariIni).sort((a, b) => b.diubah - a.diubah)
  const uang = lunas.reduce((s, p) => s + p.total, 0)

  return (
    <>
      <div className="kasir-kepala">
        <h1>Antrean kasir</h1>
        <p ref={kabar} tabIndex={-1} className="kabar" role="status">
          {galat ? galat : putus ? "Koneksi putus. Yang tampil mungkin belum yang terbaru." : terakhir ? terakhir.kata : "Pesanan dari meja masuk ke sini sendiri."}
          {terakhir && !galat ? <button type="button" className="balik" onClick={urungkan}>Urungkan</button> : null}
        </p>
      </div>

      <div className="papan">
        {LAJUR.map((l) => {
          const isi = semua.filter((p) => p.tahap === l.tahap).sort((a, b) => a.masuk - b.masuk)
          return (
            <section key={l.tahap} className="lajur" aria-labelledby={`lajur-${l.tahap}`}>
              <h2 id={`lajur-${l.tahap}`}>{l.judul} <span className="cacah">{isi.length}</span></h2>
              {isi.length ? (
                <ol>{isi.map((p) => <Tiket key={p.no} p={p} aksi={l.aksi} sekarang={sekarang} maju={maju} />)}</ol>
              ) : (
                <p className="lajur-kosong">{l.kosong}</p>
              )}
              {l.tahap === "diantar" ? (
                <div className="setoran">
                  <Gambar figur={mesinKasir} diam="" className="gambar gambar-laci" />
                  <p>Masuk laci hari ini</p>
                  <p className="setoran-uang"><RollingNumber value={uang} format={rupiah} /></p>
                  <p>{lunas.length ? `${lunas.length} pesanan lunas` : "Belum ada yang bayar"}</p>
                  {lunas[0] ? (
                    <Paper stock="receipt" edge={{ top: "perf", bottom: "torn" }} tilt={-1.2} className="lunas">
                      <span>{lunas[0].meja}, #{lunas[0].no}</span><span>{rupiah(lunas[0].total)}</span>
                      <strong key={lunas[0].no} className="stempel">Lunas</strong>
                    </Paper>
                  ) : null}
                </div>
              ) : null}
            </section>
          )
        })}
      </div>
      {CONTOH
        ? <button type="button" className="balik" onClick={async () => { if (await coba(isiUlangContoh)) setTerakhir(null) }}>Kembalikan ke pesanan contoh</button>
        : <button type="button" className="balik" onClick={() => keluar()}>Keluar dari akun</button>}
    </>
  )
}
