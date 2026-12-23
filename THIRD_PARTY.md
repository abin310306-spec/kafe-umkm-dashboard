# Third-party code

All of these are MIT licensed. Each license is in its repository.

| Project | Used for | Where | Changes |
|---|---|---|---|
| [Looseleaf](https://github.com/kevintngo/looseleaf), Kevin Ngo | Paper cards, flip card, receipt | `src/components/ui/{paper,tape,flip-card,receipt}.tsx`, `src/lib/ink/`, `src/looseleaf.css` | Fonts replaced, embedded textures moved to `src/assets/tekstur/` |
| [Hairline](https://github.com/lucasmarkes/hairline), Lucas Marques | Engine for the line drawings, basket figure | `src/lib/hairline-kernel.js`, npm `@lucasmarkes/hairline` | Default export added |
| [cult-ui](https://github.com/nolly-studio/cult-ui), Nolly Studio | Drawer, rolling number, shift card | `src/components/ui/{family-drawer,rolling-number,shift-card}.tsx` | Rolling number follows reduced motion, shift card opens by keyboard and touch |
