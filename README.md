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
| `year`, `make`, `model` | The card title. The title does not repeat the make if the model already starts with it. |
| `trim` | Shown with the engine, transmission, and drivetrain on one line. |
| `body` or `body_type` | Pickup, SUV, and so on. Used by the body filter. |
| `cab_type` | Shown with the body on the detail page. |
| `engine`, `cylinders`, `fuel`, `transmission`, `drivetrain` | Specs. The card uses the engine, or the fuel when the engine cell is empty. |
| `steering` | `LHD` or `RHD`. Used by the advanced filter. Right-hand-drive destinations list RHD vehicles first. |
| `spec_market` | Advanced filter: Belgium, UAE, Panama, or Other. USA and Canada are not offered as choices. |
| `exterior_color`, `exterior_color_hex` | Color name. A circle is drawn only when `exterior_color_hex` is `#RRGGBB`. |
| `interior_color` | Detail page and the interior-color filter. |
| `emissions`, `title_type` | Detail page and the spec sheet. `TBA` is skipped. |
| `equipment` | Items separated by `\|`, listed on the detail page and the spec sheet. |
| `price_usd` | Number, no currency symbol. Blank shows “Price on request”. A filled price is hidden until the viewer signs in. |
| `units_available` | Whole number. `0` hides the row. Cards read “N units available”, or “Multiple units available” at 20 or more. |
| `image_url` | A site path such as `/vehicles/photo.webp`, or an `https://` URL. |
| `gallery_urls` | More `https://` photo URLs, separated by spaces. The detail page and the photos PDF show up to eight, in this order. |
| `full_title` | Full description on the spec sheet. |
| `vin`, `stock_numbers`, `notes_internal`, `internal_notes`, `location` | Never shown on the site. Every card says “Location: Miami”. The stock number is used only in the signed-in photos PDF footer and the download file name. |

Any other column is ignored. There is no status column and no On hold, Reserved, or Sold badge.

`/inventory` opens a five-step guide: destination country, make, model (or body type), year, then fuel. The first step starts with a region — Latin America, the Caribbean, Europe, the Middle East, Africa, or Asia-Pacific — and then the countries in that region. Mexico, Canada, the United States, Russia, and Belarus are not offered. “Skip to full catalog” opens search, sort, and advanced filters. The answers and filters stay in the URL, so a view can be shared. Checking vehicles does not add them to the cart. Once at least one is checked, a bar offers Add to cart, WhatsApp with a prepared list of those vehicles, Excel, a photo PDF, and Clear selection. One selected vehicle fills a PDF page. With two or more, the PDF can be one model per page or two models per page, and a single leftover model still gets its own page. Each card has View details. The vehicle page can add that vehicle to the cart. The cart is a separate page at `/cart`, opened from the bag icon, and sends one request to a sales rep. Price range and price sorting appear only for a signed-in viewer, and only when a price is filled in.

The dev server reads the file on each request, so a refresh is enough. A published copy updates when you deploy the changed file.

## Contacts and WhatsApp

Phone and email live in `lib/site.ts`. The placeholders are examples (`555` and `sales@casauto.example`). Replace them before going live.

The WhatsApp number is `NEXT_PUBLIC_WHATSAPP_E164` (digits only, country code included, no `+`). When it is unset, the site uses `13055550198`. Set the variable before `npm run dev` or `npm run build`, because the browser bundle reads it at build time.

A vehicle’s WhatsApp button opens `wa.me` with:

`Hi, I'm interested in [year make model trim, color] (shipping to [destination country]), stock ID [id]`

The destination is whatever the buyer picked in step 1. The header WhatsApp button sends a general Miami-inventory message.

## Quote requests

“Request a quote” stores the form in the app database. The destination country from step 1 is filled in. Locally the database is a Postgres-compatible file in `.pglite/` (gitignored). A published copy uses its own Postgres database, created from `migrations/`. This is a temporary store until HubSpot is connected.

## Sign-in, prices, and downloads

Register and sign in from the header with an email and a password (8 characters or more). The password is stored as a scrypt hash. A signed-in viewer can see filled-in prices and can download a photos PDF and a spec-sheet workbook from the vehicle page. Guests see “Sign in to view price” when a price exists, “Price on request” when it does not, and locked download buttons. The download routes return 401 until a session cookie is present.

This account is only for prices and downloads. Orders, shipping status, and a document library are stage 3.

## What is not in this stage

- `/inventory/[id]` shows one CSV row, a quote button, WhatsApp, and the two downloads. Trim comparison and a shipping estimate are stage 2.
- A client account for orders, shipping status, and documents is stage 3.
