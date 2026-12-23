# Kafe UMKM: order system and owner dashboard

A small web system for an independent café. Customers order from their phone through a QR code on the table. The cashier works from one queue screen. The owner gets a dashboard that shows which menu items make money and which only make work.

> **Status:** in progress. This is a self-initiated concept project. No real café is involved yet, and every number on screen is **sample data** written by hand for the concept.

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

The three screens share one order list, so an order sent from the menu shows up at the cashier right away, including in another tab of the same browser. The addresses are `#/`, `#/kasir` and `#/laporan`.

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

## How it is built

- `src/`: React, TypeScript and Vite. Demo orders are kept in the browser's `localStorage`, so the menu works without a server.
- `src/figures/`: the 3D line drawings (the coffee cart, all eight menu items, the till and the busy-hour pillars), drawn for this project on the Hairline engine.
- `R/` (planned): base R scripts that generate the synthetic transactions, clean them and run the analysis. Output is JSON.

Paper components, drawing engine and motion pieces come from open source projects, listed in [THIRD_PARTY.md](THIRD_PARTY.md).

```bash
npm install
npm run dev     # http://localhost:5175
npm run build
```

## About the data

The menu, prices and orders and report figures shown today are samples. The dashboard will later use synthetic transactions: 90 days, about 20 menu items, with morning and late-afternoon peaks and busier weekends. They show how the analysis works. They say nothing about any real café.
