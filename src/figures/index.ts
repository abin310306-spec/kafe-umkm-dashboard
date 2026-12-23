import boluGulaAren from "./bolu-gula-aren"
import donatKampoeng from "./donat-kampoeng"
import earlGrey from "./earl-grey-milk-tea"
import esTehRemon from "./es-teh-remon"
import gelas from "./gelas"
import kopiFilter from "./kopi-filter"
import kopiHitam from "./kopi-hitam-tetangga"
import lumpiaAyam from "./lumpia-ayam"
import onigiri from "./onigiri"

/** Gambar tiap menu, dicari pakai id menunya. */
export const FIGUR = {
  "es-kopi-susu-tetangga": gelas,
  "kopi-hitam-tetangga": kopiHitam,
  "kopi-filter": kopiFilter,
  "earl-grey-milk-tea": earlGrey,
  "es-teh-remon": esTehRemon,
  "donat-kampoeng": donatKampoeng,
  "bolu-gula-aren": boluGulaAren,
  onigiri,
  "lumpia-ayam": lumpiaAyam,
}
export type IdMenu = keyof typeof FIGUR
