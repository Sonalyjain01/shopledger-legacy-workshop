# ShopLedger agent instructions

## Stack and module map

- Backend: Node.js and Express.
- Frontend: plain HTML, CSS, and browser JavaScript.
- Persistence: `data/db.json`, read and written by `lib/store.js`.

- `server.js` starts Express, serves `public/`, and mounts the API routers.
- `public/index.html`, `public/js/app.js`, and `public/css/style.css` implement the browser UI.
- `routes/products.js` serves catalog and coupon data.
- `routes/orders.js` handles order listing, creation, and cancellation.
- `routes/customers.js` handles Khata customers and settlements.
- `routes/reports.js` serves pricing preview, dashboard, reconciliation, and data export endpoints.
- `lib/orders.js`, `lib/inventory.js`, `lib/pricing.js`, `lib/tax.js`, `lib/coupons.js`, and `lib/ledger.js` implement order, stock, price, tax, coupon, and credit logic.
- `lib/invoice.js`, `lib/reports.js`, and `lib/dates.js` implement invoice rendering, reports, and date helpers.
- `lib/store.js` reads and writes `data/db.json`.
- `config.js` contains runtime settings, shop details, tax slabs, and coupon definitions.

## Commands

- `npm start` runs `node server.js`.
- `npm test` is a placeholder that exits with an error; no test suite is configured.

## Working rules

- Write characterization tests before changing behaviour.
- Change only the module the ticket is about.
- Tests must never read or write `data/db.json`.
- Add no dependencies.
