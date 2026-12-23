import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "@fontsource/alfa-slab-one/latin-400.css"
import "@fontsource/barlow/latin-400.css"
import "@fontsource/barlow/latin-600.css"
import "@fontsource/barlow/latin-700.css"
import "@fontsource/barlow-condensed/latin-700.css"
import "./looseleaf.css"
import "./gerobak.css"
import { InkProvider } from "@/lib/ink/react"
import { MenuPelanggan } from "./MenuPelanggan"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <InkProvider defs={false}>
      <MenuPelanggan />
    </InkProvider>
  </StrictMode>,
)
