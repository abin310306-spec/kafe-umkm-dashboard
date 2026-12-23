import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "@fontsource/covered-by-your-grace/latin-400.css"
import "@fontsource/plus-jakarta-sans/latin-400.css"
import "@fontsource/plus-jakarta-sans/latin-600.css"
import "@fontsource/plus-jakarta-sans/latin-700.css"
import "@fontsource/sometype-mono/latin-400.css"
import "@fontsource/sometype-mono/latin-700.css"
import "./looseleaf.css"
import "./tuku.css"
import { InkProvider } from "@/lib/ink/react"
import { App } from "./App"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <InkProvider defs={false}>
      <App />
    </InkProvider>
  </StrictMode>,
)
