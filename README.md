# CAS Auto

Inventory site for CAS Auto, a Miami exporter of new vehicles for dealers and private buyers in Latin America and the Caribbean. Stage 1 is the catalog at `/inventory`.

The site is in English. Vehicles are read from `data/inventory.csv`. Add or edit a row and refresh — the cards update without a code change.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3847/inventory](http://127.0.0.1:3847/inventory).

```bash
npm run build
npm start
```

The production server uses the same port, 3847.

## Edit the inventory

Open `data/inventory.csv` in a spreadsheet or a text editor. Keep the header row. Each data row is one vehicle.

| Column | What it is |
| --- | --- |
| `id` | Stock ID used in links and WhatsApp. Letters, numbers, hyphens, underscores. Must be unique. |
| `vin` | Stored in the table only. Never shown on the site. |
| `year`, `make`, `model` | The card title. The title does not repeat the make if the model already starts with it. |
| `trim` | Shown with the engine, transmission, and drivetrain on one line. |
| `body` | Pickup, SUV, and so on. Used by the body filter. |
| `engine`, `fuel`, `transmission`, `drivetrain` | Specs. Fuel is on the detail page. |
| `exterior_color`, `exterior_color_hex` | Color name and a `#RRGGBB` swatch. |
| `interior_color` | Shown on the detail page. |
| `price_usd` | Number, no currency symbol. Leave it blank to show “Price on request”. |
| `price_terms` | Delivery terms, for example `EX Miami`. Shown next to the price. |
| `location` | Used in the available status, for example “Available in Miami”. |
| `status` | `available`, `on_hold`, `in_transit`, or `sold`. |
| `units_available` | Whole number. Available cards read “2 units” or “1 unit”. |
| `image_url` | A site path such as `/vehicles/photo.webp`, or an `https://` URL. |
| `short_description` | One or two sentences on the detail page. |
| `is_example` | Optional. `true` marks the card as example data. |
| `internal_notes` | Optional. Service notes such as “Vehicle Dirty”. Never shown on the site. |

Any other column is ignored. Quote requests do not read this file except to attach the vehicle the buyer picked.

The five rows shipped with the project are example data. Photos are representative and come from Wikimedia Commons:

- 2025 RAM 1500 RHO Crew Cab 4x4, front NYIAS 2025
- Ram 1500 Limited 5.7L V8 Hemi DT Granite Crystal Metallic (13)
- Toyota Land Cruiser 250 ZX First Edition
- 2026 Jeep Wrangler 4-door Rubicon Whitecap, front left
- Peugeot Landtrek BlueHDi 180 Allure 4x4 2025

Replace the rows, or set `is_example` to `false`, when live stock is ready. The dev server reads the file on each request, so a refresh is enough. A published copy updates when you deploy the changed file.

## Contacts and WhatsApp

Phone, email, and the WhatsApp number live in `lib/site.ts`. The placeholders are examples (`555` and `sales@casauto.example`). Replace them before going live.

A vehicle’s WhatsApp button opens `wa.me` with:

`Hi, I'm interested in [year make model trim, color], stock ID [id]`

The header WhatsApp button sends a general Miami-inventory message.

## Quote requests

“Request a quote” stores the form in the app database. Locally that is a Postgres-compatible file in `.pglite/` (gitignored). A published copy uses its own Postgres database, created from `migrations/`. This is a temporary store until HubSpot is connected.

## What is not in this stage

- `/inventory/[id]` shows the row from the CSV, a quote button, and WhatsApp. Trim comparison and a shipping estimate are stage 2.
- A client account for orders, shipping status, and documents is stage 3. There is no login in this stage.
