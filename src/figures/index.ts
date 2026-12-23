import americano from "./americano"
import gelas from "./gelas"
import kopiTubruk from "./kopi-tubruk"
import matchaLatte from "./matcha-latte"
import nasiGoreng from "./nasi-goreng"
import pisangGoreng from "./pisang-goreng"
import rotiBakar from "./roti-bakar"
import tehTarik from "./teh-tarik"

/** Gambar tiap menu, dicari pakai id menunya. */
export const FIGUR = {
  "es-kopi-susu": gelas,
  "kopi-tubruk": kopiTubruk,
  americano,
  "matcha-latte": matchaLatte,
  "teh-tarik": tehTarik,
  "pisang-goreng": pisangGoreng,
  "roti-bakar": rotiBakar,
  "nasi-goreng": nasiGoreng,
}
export type IdMenu = keyof typeof FIGUR
