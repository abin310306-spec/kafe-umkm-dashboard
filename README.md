# Kopi Tuku concept: order system and owner dashboard

A small web system for a neighbourhood coffee shop, styled after Toko Kopi Tuku. Customers order from their phone through a QR code on the table. The cashier works from one queue screen. The owner gets a dashboard that shows which menu items make money and which only make work.

> **Status:** in progress. This is an **unofficial, self-initiated portfolio concept**. It is not made by, endorsed by or affiliated with Toko Kopi Tuku, and the name belongs to its owner. Every order, sales figure and margin on screen is **simulated**.

## The problem

| Who | Today | What they need |
|---|---|---|
| Customer | Queues at the counter and reads a menu on the wall | Menu, prices and photos on their phone, ordered from the table |
| Cashier | Writes orders on paper, which get lost or mixed up | One screen with each order's status: new, in progress, done |
| Owner | Cannot tell which items are profitable, and ingredients go to waste | Daily sales, busy hours, and a clear call on each menu item |

## What it does

1. **Customer menu (mobile first):** categories, a 3D line drawing of every dish, prices, a cart, and notes such as "less sugar". After sending, the receipt tracks the order step by step, and the order can be taken back until the cashier starts it. The table number is fixed for now; reading it from the QR code comes later.
2. **Cashier queue:** three columns (New, In progress, Unpaid) with notes and waiting time on each ticket, undo for every move, and the day's takings.
3. **Owner dashboard:**
   - The main finding in plain language at the top, with suggestions for next week.
   - Revenue for the week, plus today's takings read live from the cashier screen.
   - Busy hours as a 3D figure for each day, with the full table next to it.
   - Every item plotted by how often it sells against its margin.

The three screens share one order list, so an order sent from the menu shows up at the cashier right away, including in another tab of the same browser. With the database connected, it also works across devices. The addresses are `#/`, `#/kasir` and `#/laporan`.

## Out of scope for the first version

Real payments, logins, ingredient stock and multiple branches.

## Progress

- [x] Customer menu: categories, cart, notes per item, receipt, failed-connection state
- [x] Order tracking for the customer
- [x] Cashier queue
- [x] Owner dashboard on sample numbers
- [ ] Synthetic transactions and the R analysis behind the dashboard
- [ ] A server, so orders can travel between devices

The first static concept is kept in `design/` for comparison.

## Try the prototype

Download [`design/prototipe/kopi-tuku.html`](design/prototipe/kopi-tuku.html) and open it in Chrome, Edge or Firefox. File previews that switch JavaScript off cannot run it. It is one file and needs no server or internet. The customer's phone sits next to the cashier and owner screens, so an order can be followed from the table to the report. Reloading starts it over. Rebuild it with `node design/prototipe/buat.mjs`.

## Figma and mockups

- `design/figma/plugin/` builds 15 linked screens, 14 figure components, colour styles and text styles as native Figma layers. In Figma Desktop: **Plugins > Development > Import plugin from manifest**, pick `design/figma/plugin/manifest.json`, then run it in an empty file. Layers are placed by position, without auto layout.
- `design/figma/svg/` holds the same screens as SVG, one file each.
- `design/mockup/` holds the mockup images.

With `npm run dev` running, rebuild both with `node design/figma/buat.mjs` and then `node design/mockup/buat.mjs`. They use the Chrome already installed on the computer.

The landscape slides for social media are in `design/threads/`. Rebuild them with `node design/threads/buat.mjs` while the dev server is running.

## How it is built

- `src/`: React, TypeScript and Vite. Without a server, demo orders are kept in the browser's `localStorage`. Add `?contoh` to the address to force this demo mode.
- `src/figures/`: the 3D line drawings (the shop, all nine menu items, the till and the busy-hour pillars), drawn for this project on the Hairline engine.
- `R/` (planned): base R scripts that generate the synthetic transactions, clean them and run the analysis. Output is JSON.

Paper components, drawing engine and motion pieces come from open source projects, listed in [THIRD_PARTY.md](THIRD_PARTY.md).

```bash
npm install
npm run dev     # http://localhost:5175
npm run build
```

## Database

Orders can be stored in Supabase (Postgres). The SQL is in `supabase/migrations/`.

1. Copy `.env.example` to `.env.local` and fill in the project address and the publishable key.
2. Create a user for the cashier in the Supabase dashboard, then add that user to the `petugas` table.

Customers have no account. Each order is opened with a random key that only their phone has. Only users listed in `petugas` can read the queue and move orders, and the database enforces this with row level security. Prices are checked on the server and stored with each order. The cost figures behind the profit numbers are simulated.

## Look

Kraft paper, thin black lines and an orange active tab follow the palette of [tuku.coffee](https://www.tuku.coffee/en). Tuku's own typefaces, logo and photos are not used. Headings are set in Papan Miring, a narrower copy of Boogaloo slanted by 10 degrees (`design/font/miring.py`), prices are set in Sometype Mono and body text in Plus Jakarta Sans.

## About the data

Item names and prices were noted in December 2026 from two third-party lists, [Kopi Bandung](https://www.kopibandung.com/2026/12/menu-kopi-tuku.html) and [Nona Belanja](https://nonabelanja.com/menu-kopi-tuku/), keeping only items where both agree. They may be out of date. The "what's in it" lines are inferred from names and photos and are not recipes or allergen information.

Orders and report figures are made up and say nothing about how Toko Kopi Tuku sells. The dashboard will later use synthetic transactions: 90 days, about 20 menu items, with morning and late-afternoon peaks and busier weekends. They show how the analysis works.
