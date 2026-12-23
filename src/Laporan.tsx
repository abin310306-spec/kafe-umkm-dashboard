import { useState } from "react"

import { Paper } from "@/components/ui/paper"
import { RollingNumber } from "@/components/ui/rolling-number"
import { FIGUR } from "@/figures"
import jamRamai from "@/figures/jam-ramai"
import { angka, rupiah } from "./data"
import { Gambar } from "./Gambar"
import { HARI, JAM, KALI_SORE, MINGGU_INI, PENJUALAN, PESANAN_JAM, RATA_PORSI, RATA_UNTUNG } from "./data-laporan"
import { useAntrean } from "./pesanan"
import { CONTOH, useRuang } from "./server"

const pekat = (v: number) => (v >= 16 ? 5 : v >= 12 ? 4 : v >= 9 ? 3 : v >= 6 ? 2 : 1)
const PUNCAK = Math.max(...PESANAN_JAM.flat())

function JamRamai() {
  const [hari, setHari] = useState(5)
  return (
    <section aria-labelledby="h-jam">
      <h2 id="h-jam">Paling ramai Sabtu jam 17</h2>
      <p>Senin sampai Kamis paling ramai jam 7 pagi. Mulai Jumat, ramainya pindah ke jam 17.</p>
      <div className="kategori" role="group" aria-label="Pilih hari">
        {HARI.map((h, i) => <button key={h} type="button" aria-pressed={i === hari} aria-label={h} onClick={() => setHari(i)}>{h.slice(0, 3)}</button>)}
      </div>
      <Gambar figur={jamRamai} diam="" nilai={hari} className="gambar gambar-jam" />
      <p className="ket">Tiang dari kiri ke kanan: jam {JAM[0]} sampai jam {JAM.at(-1)}. Makin tinggi, makin banyak pesanan.</p>
      <div className="gulir" tabIndex={0} role="region" aria-label="Tabel jam ramai">
        <table className="panas">
          <caption>Pesanan per jam, seminggu</caption>
          <thead><tr><th scope="col">Jam</th>{HARI.map((h, i) => <th key={h} scope="col" data-pilih={i === hari ? "" : undefined}><abbr title={h}>{h.slice(0, 3)}</abbr></th>)}</tr></thead>
          <tbody>
            {PESANAN_JAM.map((r, i) => (
              <tr key={JAM[i]}><th scope="row">{JAM[i]}</th>{r.map((v, j) => <td key={j} data-pekat={pekat(v)} data-puncak={v === PUNCAK ? "" : undefined}>{v}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* Sumbu mulai dari 25 porsi dan Rp 3.000 supaya titiknya tidak berdesakan di satu pojok. */
const X = (v: number) => 56 + ((v - 25) / 115) * 444
const Y = (v: number) => 290 - ((v - 3000) / 15000) * 270
const LETAK: Record<string, [string, number, number, "start" | "middle" | "end"]> = {
  "es-kopi-susu-tetangga": ["Es Kopi Susu", 8, -16, "end"], "kopi-hitam-tetangga": ["Kopi Hitam", 12, 0, "start"], "kopi-filter": ["Kopi Filter", 16, 6, "start"],
  "earl-grey-milk-tea": ["Earl Grey", 12, 5, "start"], "es-teh-remon": ["Teh Remon", 12, 10, "start"], "donat-kampoeng": ["Donat", 12, 5, "start"],
  "bolu-gula-aren": ["Bolu", -2, -13, "middle"], onigiri: ["Onigiri", 12, 5, "start"], "lumpia-ayam": ["Lumpia", 12, 10, "start"],
}

function LarisUntung() {
  return (
    <section aria-labelledby="h-untung">
      <h2 id="h-untung">Laris belum tentu untung</h2>
      <p>Kopi Filter untung {rupiah(15500)} per porsi, tapi cuma laku 36 seminggu.</p>
      <svg viewBox="0 0 520 336" className="sebar" role="img" aria-label="Sebaran menu menurut porsi terjual dan untung per porsi. Angkanya ada di tabel di bawah.">
        <rect x="56" y="20" width="444" height="270" fill="#fff" stroke="#141414" strokeWidth="2" />
        <line x1={X(RATA_PORSI)} x2={X(RATA_PORSI)} y1="20" y2="290" className="sebar-rata" />
        <line x1="56" x2="500" y1={Y(RATA_UNTUNG)} y2={Y(RATA_UNTUNG)} className="sebar-rata" />
        {[4000, 8000, 12000, 16000].map((v) => <text key={v} x="50" y={Y(v) + 5} textAnchor="end" className="sebar-sumbu">{v / 1000} rb</text>)}
        {[40, 80, 120].map((v) => <text key={v} x={X(v)} y="308" textAnchor="middle" className="sebar-sumbu">{v}</text>)}
        <text x="278" y="330" textAnchor="middle" className="sebar-judul">Porsi terjual seminggu</text>
        <text x="64" y="38" className="sebar-judul">Untung per porsi</text>
        {PENJUALAN.map((p) => {
          const [nama, dx, dy, a] = LETAK[p.menu.id], sorot = p.menu.id === "kopi-filter"
          return (
            <g key={p.menu.id} data-sorot={sorot ? "" : undefined}>
              <circle cx={X(p.porsi)} cy={Y(p.untung)} r={sorot ? 10 : 7}><title>{`${p.menu.nama}: ${p.porsi} porsi, untung ${rupiah(p.untung)}`}</title></circle>
              <text x={X(p.porsi) + dx} y={Y(p.untung) + dy} textAnchor={a}>{nama}</text>
            </g>
          )
        })}
      </svg>
      <p className="ket">Garis putus-putus itu rata-rata semua menu.</p>
      <div className="gulir" tabIndex={0} role="region" aria-label="Tabel penjualan menu">
        <table>
          <caption>Penjualan per menu, seminggu</caption>
          <thead><tr><th scope="col">Menu</th><th scope="col">Porsi</th><th scope="col">Untung</th><th scope="col" className="kiri">Artinya</th></tr></thead>
          <tbody>
            {[...PENJUALAN].sort((a, b) => b.porsi - a.porsi).map((p) => (
              <tr key={p.menu.id}><th scope="row">{p.menu.nama}</th><td>{p.porsi}</td><td>{angka(p.untung)}</td><td className="kiri">{p.kelompok}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** Dihitung database dari pesanan yang lunas, lewat view penjualan_menu. */
function Terjual() {
  const { akses, terjual } = useRuang()
  if (akses !== "petugas") return null
  return (
    <section aria-labelledby="h-terjual" className="terjual">
      <h2 id="h-terjual">Pesanan yang masuk, 7 hari terakhir</h2>
      {terjual.length ? (
        <div className="gulir" tabIndex={0} role="region" aria-label="Tabel pesanan yang masuk">
          <table>
            <caption>Dihitung dari pesanan lunas di database. Modalnya simulasi.</caption>
            <thead><tr><th scope="col">Menu</th><th scope="col">Porsi</th><th scope="col">Omzet</th><th scope="col">Untung</th></tr></thead>
            <tbody>{terjual.map((t) => <tr key={t.menu_id}><th scope="row">{t.nama}</th><td>{t.porsi}</td><td>{angka(t.omzet)}</td><td>{angka(t.untung)}</td></tr>)}</tbody>
          </table>
        </div>
      ) : <p>Belum ada pesanan yang lunas minggu ini.</p>}
    </section>
  )
}

export default function Laporan() {
  const semua = useAntrean()
  const { akses } = useRuang()
  const boleh = CONTOH || akses === "petugas"
  const kini = new Date().toDateString()
  const lunas = semua.filter((p) => p.tahap === "lunas" && new Date(p.diubah).toDateString() === kini)
  const uang = lunas.reduce((s, p) => s + p.total, 0)

  return (
    <main className="halaman laporan">
      <div className="lap-kepala">
        <div>
          <h1>Kopi Filter jarang dipesan, padahal untung per porsinya paling besar</h1>
          <p className="simulasi"><b>Simulasi</b> Semua angka mingguan di sini karangan, bukan data Toko Kopi Tuku.</p>
        </div>
        <Gambar figur={FIGUR["kopi-filter"]} diam="36 porsi seminggu" className="gambar gambar-temuan" />
      </div>

      <dl className="ringkas">
        <div><dt>Omzet minggu ini</dt><dd>{rupiah(MINGGU_INI.omzet)}</dd></div>
        <div><dt>Untung kotor</dt><dd>{rupiah(MINGGU_INI.untung)}</dd></div>
        <div><dt>Porsi terjual</dt><dd>{angka(MINGGU_INI.porsi)}</dd></div>
        <div className="ringkas-kini"><dt>Hari ini, langsung dari kasir</dt>{boleh ? <dd><RollingNumber value={uang} format={rupiah} /></dd> : null}<dd className="ringkas-ket">{!boleh ? <a href="#/kasir">Masuk sebagai petugas dulu</a> : lunas.length ? `${lunas.length} pesanan lunas` : "Belum ada pesanan yang lunas"}</dd></div>
      </dl>

      <Terjual />

      <Paper stock="graph" tilt={false} className="lembar-laporan">
        <JamRamai />
        <LarisUntung />
      </Paper>

      <section aria-labelledby="h-saran" className="saran">
        <h2 id="h-saran">Coba minggu depan</h2>
        <ul>
          <Paper as="li" stock="card" tape="top" tilt={-1.4}><h3>Naikkan Kopi Filter</h3><p>Taruh di urutan atas menu, atau jual sepaket dengan Bolu Gula Aren.</p></Paper>
          <Paper as="li" stock="card" tape="top" tilt={0.9}><h3>Tambah orang di akhir pekan</h3><p>Sabtu dan Minggu jam 15 sampai 19, pesanannya {KALI_SORE.toLocaleString("id-ID", { maximumFractionDigits: 1 })} kali hari biasa.</p></Paper>
          <Paper as="li" stock="card" tape="top" tilt={-0.6}><h3>Tinjau harga Donat Kampoeng</h3><p>Laku 118 porsi, untungnya cuma {rupiah(3500)}. Naik {rupiah(1000)} masih di bawah Bolu Gula Aren.</p></Paper>
        </ul>
      </section>
    </main>
  )
}
