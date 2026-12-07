# Alok Plastics Website — Third-Party Credits

All open-source assets and libraries used in this project.

---

## India SVG Map

**Source:** Natural Earth 1:10m Admin 0 Countries, India point-of-view edition (`ne_10m_admin_0_countries_ind.geojson`, github.com/nvkelso/natural-earth-vector). **Licence:** public domain (naturalearthdata.com/about/terms-of-use). Depicts India's boundary per the Government of India. Processed by `scripts/gen-world-dots.mjs` into `src/components/sections/worldDots.ts`. Illustrations in `src/components/art/` are original work.

---

## World Map (Pan Bharat section)

**Source:** Natural Earth 1:50m Gray Earth shaded relief with water (`GRAY_50M_SR_W`, github.com/nvkelso/natural-earth-raster) and Natural Earth 1:50m land polygons (`ne_50m_land.geojson`, github.com/nvkelso/natural-earth-vector). **Licence:** public domain (naturalearthdata.com/about/terms-of-use). Colour-graded to the brand burgundy ramp and cropped to 84 N to 58 S by `scripts/make-world-map.py`; output `public/images/backgrounds/world-map-burgundy.webp`. The image carries land and relief only: no country borders, no names.

---

## Fonts (self-hosted via next/font/google)

| Font | Licence | Source |
|---|---|---|
| Archivo | Open Font Licence 1.1 | Google Fonts / Omnibus-Type |
| Inter | Open Font Licence 1.1 | Google Fonts / Rasmus Andersson |
| Noto Sans Devanagari | Open Font Licence 1.1 | Google Fonts / Google Inc. |
| JetBrains Mono | Open Font Licence 1.1 | Google Fonts / JetBrains |

---

## Open Source Libraries

| Library | Licence | Use |
|---|---|---|
| Next.js | MIT | Framework |
| React | MIT | UI library |
| GSAP | GSAP Club Greensock Standard Licence (free for most uses since v3.13) | Animation |
| @gsap/react | MIT | React integration |
| Lenis | MIT | Smooth scroll |
| motion | MIT | Micro-interactions |
| Zod | MIT | Schema validation |
| Fuse.js | Apache 2.0 | Client-side search |
| sharp | Apache 2.0 | Image processing |
| pixelmatch | ISC | Logo fidelity test |
| @playwright/test | Apache 2.0 | Testing |
| @axe-core/playwright | MPL 2.0 | Accessibility testing |
| Tailwind CSS | MIT | Utility CSS |

---

_Update this file when any new open-source asset is added._
