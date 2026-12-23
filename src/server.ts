import { useSyncExternalStore } from "react"
import type { SupabaseClient } from "@supabase/supabase-js"

import type { Item, Pesanan, Tahap } from "./pesanan"

const URL_SERVER = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KUNCI_SERVER = import.meta.env.VITE_SUPABASE_KEY as string | undefined

/** Mode contoh: pesanan cuma di browser ini. Dipakai kalau server belum diatur, atau alamatnya memuat ?contoh. */
export const CONTOH = !URL_SERVER || !KUNCI_SERVER || new URLSearchParams(location.search).has("contoh")

type BarisServer = {
  no: number; kunci?: string; meja: string; tahap: Tahap; total: number; masuk: string; diubah: string
  item_pesanan: { menu_id: string; jumlah: number; harga: number; catatan: string }[]
}
const jadiPesanan = (b: BarisServer): Pesanan => ({
  no: b.no, kunci: b.kunci, meja: b.meja, tahap: b.tahap, total: b.total, masuk: Date.parse(b.masuk), diubah: Date.parse(b.diubah),
  item: b.item_pesanan.map((i) => ({ id: i.menu_id, jumlah: i.jumlah, harga: i.harga, catatan: i.catatan })),
})

/** Simpanan kecil yang bekerja selama ada layar yang memakainya. */
function simpanan<T>(awal: T, mulai: () => () => void) {
  let isi = awal, henti: (() => void) | undefined
  const pendengar = new Set<() => void>()
  const lihat = () => isi
  const langganan = (f: () => void) => {
    pendengar.add(f)
    if (pendengar.size === 1) henti = mulai()
    return () => { pendengar.delete(f); if (!pendengar.size) { henti?.(); henti = undefined } }
  }
  return { lihat, ganti: (baru: T) => { isi = baru; pendengar.forEach((f) => f()) }, pakai: () => useSyncExternalStore(langganan, lihat) }
}

/** Jalankan berkala, tapi diam waktu tabnya tidak dilihat. */
function berkala(kerja: () => void, jeda: number) {
  const jalan = () => { if (!document.hidden) kerja() }
  jalan()
  const i = setInterval(jalan, jeda)
  document.addEventListener("visibilitychange", jalan)
  return () => { clearInterval(i); document.removeEventListener("visibilitychange", jalan) }
}

/* Pelanggan: tanpa akun. Tiap pesanan dibuka dengan kunci acak yang disimpan di HP-nya. */

async function panggil<T>(nama: string, isi: object): Promise<T> {
  const r = await fetch(`${URL_SERVER}/rest/v1/rpc/${nama}`, {
    method: "POST", headers: { apikey: KUNCI_SERVER!, "Content-Type": "application/json" }, body: JSON.stringify(isi), signal: AbortSignal.timeout(10_000),
  })
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.message ?? "SERVER")
  return r.json()
}

const LACI = "kopi-tuku-konsep:kunci"
let kunciku: string[] = []
try { kunciku = JSON.parse(localStorage.getItem(LACI) ?? "[]").filter((k: unknown) => typeof k === "string") } catch { /* mulai kosong */ }
function simpanKunci(baru: string[]) {
  kunciku = baru.slice(-30)
  try { localStorage.setItem(LACI, JSON.stringify(kunciku)) } catch { /* tetap diingat selama halaman terbuka */ }
}

const punyaku = simpanan<Pesanan[]>([], () => berkala(() => { segarkanPunyaku().catch(() => { /* dicoba lagi putaran berikutnya */ }) }, 4_000))
export const usePunyaku = punyaku.pakai

async function segarkanPunyaku() {
  if (!kunciku.length) return
  const diminta = kunciku
  const datang = (await panggil<BarisServer[]>("lihat_pesanan", { p_kunci: diminta })).map(jadiPesanan)
  // Pesanan yang dikirim selagi menunggu jawaban jangan sampai hilang.
  const baru = punyaku.lihat().filter((p) => p.kunci && !diminta.includes(p.kunci))
  punyaku.ganti([...datang, ...baru])
  const usang = datang.filter((p) => p.tahap === "lunas" && Date.now() - p.diubah > 86_400_000).map((p) => p.kunci)
  if (usang.length) simpanKunci(kunciku.filter((k) => !usang.includes(k)))
}

export async function kirimKeServer(kunci: string, meja: string, item: Item[], total: number): Promise<Pesanan> {
  // Kuncinya dicatat sebelum dikirim. Kalau jawabannya hilang di jalan, pesanannya tetap ketemu.
  if (!kunciku.includes(kunci)) simpanKunci([...kunciku, kunci])
  const p = jadiPesanan(await panggil<BarisServer>("kirim_pesanan", { p_kunci: kunci, p_meja: meja, p_item: item.map(({ id, jumlah, catatan }) => ({ id, jumlah, catatan })), p_total: total }))
  punyaku.ganti([...punyaku.lihat().filter((x) => x.no !== p.no), p])
  return p
}

export async function tarikDariServer(no: number): Promise<Pesanan | null> {
  const lama = punyaku.lihat().find((p) => p.no === no)
  if (!lama?.kunci) return null
  const b = await panggil<BarisServer | null>("tarik_pesanan", { p_kunci: lama.kunci })
  if (!b) { segarkanPunyaku().catch(() => {}); return null }
  simpanKunci(kunciku.filter((k) => k !== lama.kunci))
  punyaku.ganti(punyaku.lihat().filter((p) => p.no !== no))
  return jadiPesanan(b)
}

/* Petugas: masuk dengan akun. Yang menentukan boleh atau tidak adalah aturan di database, bukan layar ini. */

export type TerjualMenu = { menu_id: string; nama: string; porsi: number; omzet: number; untung: number }
type Ruang = { akses: "cek" | "keluar" | "bukan" | "petugas"; antrean: Pesanan[]; terjual: TerjualMenu[]; putus: boolean }
const KOSONG: Ruang = { akses: "cek", antrean: [], terjual: [], putus: false }

let klien: Promise<SupabaseClient> | undefined
const ambilKlien = () => (klien ??= import("@supabase/supabase-js").then((m) => m.createClient(URL_SERVER!, KUNCI_SERVER!)))

const ruang = simpanan<Ruang>(KOSONG, () => {
  if (CONTOH) return () => {}
  let selesai = false
  const bersih: (() => void)[] = []
  ambilKlien().then((k) => {
    if (selesai) return
    // Dilepas dari panggilan balik auth, karena memanggil Supabase di dalamnya bisa saling menunggu.
    const { data } = k.auth.onAuthStateChange(() => setTimeout(() => { if (!selesai) segarkanRuang() }))
    const saluran = k.channel("antrean").on("postgres_changes", { event: "*", schema: "public", table: "pesanan" }, () => segarkanRuang()).subscribe()
    bersih.push(() => data.subscription.unsubscribe(), () => { k.removeChannel(saluran) }, berkala(segarkanRuang, 15_000))
  }).catch(() => ruang.ganti({ ...ruang.lihat(), putus: true }))
  return () => { selesai = true; bersih.forEach((f) => f()) }
})
export const useRuang = ruang.pakai

let urutan = 0
async function segarkanRuang() {
  const ini = ++urutan
  try {
    const k = await ambilKlien()
    const { data: { session } } = await k.auth.getSession()
    let baru: Ruang = { ...KOSONG, akses: "keluar" }
    if (session) {
      const petugas = await k.from("petugas").select("user_id").maybeSingle().throwOnError()
      if (!petugas.data) baru = { ...KOSONG, akses: "bukan" }
      else {
        const pagi = new Date(); pagi.setHours(0, 0, 0, 0)
        const [antrean, terjual] = await Promise.all([
          k.from("pesanan").select("no, meja, tahap, total, masuk, diubah, item_pesanan(menu_id, jumlah, harga, catatan)")
            .or(`tahap.in.(baru,dibuat,diantar),and(tahap.eq.lunas,diubah.gte.${pagi.toISOString()})`).order("no").throwOnError(),
          k.from("penjualan_menu").select("menu_id, nama, porsi, omzet, untung").order("porsi", { ascending: false }).throwOnError(),
        ])
        baru = { akses: "petugas", antrean: (antrean.data as BarisServer[]).map(jadiPesanan), terjual: terjual.data as TerjualMenu[], putus: false }
      }
    }
    if (ini === urutan) ruang.ganti(baru)
  } catch {
    if (ini === urutan) ruang.ganti({ ...ruang.lihat(), putus: true })
  }
}

export async function masuk(email: string, sandi: string): Promise<string> {
  try {
    const { error } = await (await ambilKlien()).auth.signInWithPassword({ email, password: sandi })
    if (!error) return ""
    return error.code === "invalid_credentials" ? "Email atau kata sandinya salah." : "Belum bisa masuk. Coba lagi sebentar."
  } catch { return "Server tidak terjangkau. Cek koneksi." }
}
export const keluar = async () => { await (await ambilKlien()).auth.signOut({ scope: "local" }) }

export async function pindahDiServer(no: number, dari: Tahap, ke: Tahap): Promise<boolean> {
  const { data } = await (await ambilKlien()).from("pesanan").update({ tahap: ke }).eq("no", no).eq("tahap", dari).select("no").throwOnError()
  await segarkanRuang()
  return !!data?.length
}
