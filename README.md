# NutBytes

Ordering website for NutBytes (traditional sweets with nuts and dry fruit, Ongole).
Scroll-driven 3D hero (nuts assemble into a laddu), a pinned menu with per-product
background tints, a cart, and WhatsApp / Instagram ordering. English and Telugu.

## Stack
Next.js (App Router) · React Three Fiber · GSAP ScrollTrigger · Lenis · TypeScript

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```
No database. Orders are sent as a pre-filled WhatsApp message. Menu, offers and photos are edited at `/admin`, which saves to this GitHub repo (see Admin panel).

## Where things live
- `data/products.json` the menu (edited from `/admin`); `lib/products.ts` reads it
- `data/offers.json` offers shown in the banner (edited from `/admin`)
- `public/img/uploads/` photos uploaded from `/admin`
- `lib/site.ts` phone numbers, Instagram, FSSAI number
- `lib/i18n.tsx` English and Telugu strings
- `lib/cart.tsx` cart state and the WhatsApp message format
- `components/NutScene.tsx` the 3D scene (nuts are real photo cutouts)
- `public/nuts/` nut cutouts + `manifest.json`
- `public/img/` product, gift and logo images

## The nuts in the 3D scene
The nuts are real photos, cut out and packed into one texture (`public/nuts/atlas.webp`).
To add or change a nut, put a flat-lay photo on a flat magenta backdrop (nuts spaced
apart, not touching) in `assets/nuts/<type>-sheet.jpg` (a second sheet: `<type>-sheet-2.jpg`), then:
```bash
node scripts/build-nuts.mjs
```
Current types: cashew, almond, walnut, pista, peanut, seed, raisin, prune, fig, date, apricot.
A new type also needs a line in `TYPES` in `components/NutScene.tsx`.
The `assets/` folder is not in this repo; commit only the regenerated files in `public/nuts/`.

## Prices
No prices anywhere on the site, in the cart or in the order messages. Each product only lists the pack sizes it is sold in (`sizes` in `public/data/catalog.js`, editable in /admin).

## Hero box image
`public/img/hero-box*.webp` are built from the client's mock-up: `node scripts/build-hero-box.mjs "<box photo .jpeg>"`.

## Admin panel (/admin)
The client logs in at `/admin` to add, edit, reorder and remove menu items, add and remove offers
(with an optional last day), and upload or delete photos. **Publish changes** makes ONE commit to
this repo; Vercel redeploys and the site updates in about a minute. Every change is a Git commit,
so it can be undone from GitHub.

Set these in Vercel (Project > Settings > Environment Variables), then redeploy:
| Variable | What |
|---|---|
| `ADMIN_PASSWORD` | the password the client types |
| `ADMIN_SESSION_SECRET` | any random string, 32+ characters |
| `GITHUB_TOKEN` | fine-grained token, this repo only, permission **Contents: Read and write** |
| `GITHUB_REPO` | optional, default `Akhil14324/nutbytes` |
| `GITHUB_BRANCH` | optional, default `main` |

Without `GITHUB_TOKEN` (local dev) the panel saves to the project files instead, shown as "Local test mode".
Photos are shrunk to 1400px JPEG in the browser before upload. Tokens expire: renew it if saving starts failing.
