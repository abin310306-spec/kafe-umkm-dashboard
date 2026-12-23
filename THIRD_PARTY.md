# Third-party code

The code below is MIT licensed, the fonts are under the SIL Open Font License 1.1. The full license texts are in `licenses/`.

| Project | Used for | Where | Changes |
|---|---|---|---|
| [Looseleaf](https://github.com/kevintngo/looseleaf), Looseleaf contributors | Paper cards, flip card, receipt | `src/components/ui/{paper,tape,flip-card,receipt}.tsx`, `src/lib/ink/`, `src/looseleaf.css` | Fonts replaced, embedded textures moved to `src/assets/tekstur/` |
| [Hairline](https://github.com/lucasmarkes/hairline), Lucas Marques | Engine for the line drawings, basket figure | `src/lib/hairline-kernel.js`, npm `@lucasmarkes/hairline` | Default export added |
| [cult-ui](https://github.com/nolly-studio/cult-ui), Jordan-Gilliam | Drawer, rolling number, shift card | `src/components/ui/{family-drawer,rolling-number,shift-card}.tsx` | Rolling number follows reduced motion, shift card opens by keyboard and touch |

## Fonts

Boogaloo (modified and renamed Papan Miring, as its licence asks), Sometype Mono and Plus Jakarta Sans, installed from npm through [Fontsource](https://fontsource.org).
