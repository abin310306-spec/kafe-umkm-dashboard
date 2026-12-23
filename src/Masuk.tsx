import { useState, type FormEvent } from "react"

import { keluar, masuk, useRuang } from "./server"

/** Pintu layar petugas. Isinya baru tampil kalau akunnya terdaftar sebagai petugas. */
export function Masuk({ judul }: { judul: string }) {
  const { akses, putus } = useRuang()
  const [galat, setGalat] = useState("")
  const [tunggu, setTunggu] = useState(false)

  const kirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (tunggu) return
    const isi = new FormData(e.currentTarget)
    setTunggu(true)
    setGalat(await masuk(String(isi.get("email")).trim(), String(isi.get("sandi"))))
    setTunggu(false)
  }

  return (
    <section className="masuk" aria-labelledby="h-masuk">
      <h1 id="h-masuk">{judul}</h1>
      {akses === "cek" ? <p role="status">{putus ? "Server tidak terjangkau. Dicoba lagi otomatis." : "Memeriksa akun..."}</p> : akses === "bukan" ? (
        <>
          <p role="status">Akun ini belum terdaftar sebagai petugas, jadi pesanan tidak ditampilkan.</p>
          <button type="button" className="kirim" onClick={() => keluar()}>Ganti akun</button>
        </>
      ) : (
        <form onSubmit={kirim}>
          <p>Khusus petugas. Masuk dulu untuk melihat pesanan.</p>
          <label>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label>Kata sandi<input name="sandi" type="password" autoComplete="current-password" required /></label>
          {galat ? <p className="gagal" role="alert">{galat}</p> : null}
          <button type="submit" className="kirim" aria-disabled={tunggu}>{tunggu ? "Memeriksa..." : "Masuk"}</button>
        </form>
      )}
      <a className="balik" href={`?contoh${location.hash}`}>Lihat dengan pesanan contoh, tanpa akun</a>
    </section>
  )
}
