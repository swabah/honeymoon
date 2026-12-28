# Honeymoon Qatar

Bilingual (English and Arabic) honey catalog with WhatsApp ordering.
Next.js and Payload CMS run as one app, with Postgres for data and S3 for photos.

## Run locally

Needs Node 22, Bun and Docker.

```sh
bun install
cp .env.example .env        # then set PAYLOAD_SECRET
docker compose up -d        # Postgres on port 5433
bun run migrate
bun run seed:demo           # or `bun run seed` for no demo offer, gift box or sample details
bun run details             # adds the product page sections where they are empty
bun run pages               # adds missing help pages and replaces placeholder ones
bun run photos              # puts the files in photos/ on the site
bun run dev
```

- Shop: http://localhost:3000
- Admin: http://localhost:3000/admin. The first account created becomes the owner.

## How it works

- **Prices** come from the database when an order is made. The browser only stores product ids and quantities.
- **Sale prices** show only while the homepage offer is on and its end date has not passed.
- **Pages** are cached, and saving anything in the admin refreshes them.
- **Orders** are saved in the admin under Orders, then the bag opens WhatsApp with a written message, using the
  number and template in the admin. A new order is unconfirmed: the customer may not have pressed send.
  If saving fails, WhatsApp still opens and the message has no order number.
- **Stock** is counted per weight, on the product form or the Inventory page. Confirming an order takes its jars
  out, and cancelling or reopening it puts them back. Deleting an order does not, so cancel it first. At 0 the shop
  shows "Out of stock", also on gift boxes with that weight inside. An empty count means the weight is not counted.
- **Staff orders** made on the New order page use the same prices, stock, statuses and tracking.
- **Tracking** (`/en/track`) needs the order number and phone together. Once an order is confirmed, it also shows
  the customer's other orders.
- **Order updates** are sent by staff: the order page opens WhatsApp, or their email app, with the message written.
- **Roles**: staff manage the catalog, stock, homepage and orders. Only the owner manages users and order settings, or deletes orders.

## Photos

`photos/PROMPTS.md` holds one image prompt per photo and the file names.
Save a photo in `photos/` under one of those names, then run `bun run photos` to put it on the site.

`<name>-detail` is the honey close up on a product page, for example `sidr-honey-detail.png`.

To refresh only the homepage carousel, save the three 2:1 banners as `photos/hero-1-wide.png`,
`photos/hero-2-wide.png` and `photos/hero-3-wide.png`, then run `bun run photos hero`.
The importer splits each banner into two squares so they can stack on phones.

## Help pages

Edit them in the admin under Help pages. Start a line with `## ` for a heading or `- ` for a list item.
Replace every `[Add: …]` (Arabic: `[أضف: …]`) with your own details before launch.

## Products CSV

Import and export are on the Products page in the admin. Use one row per weight, and repeat the `slug` for
each weight of the same product. An import adds and updates products and never deletes them, but it replaces
the weights of every product in the file. If any row is wrong, nothing is saved.
A number in `stock_count` replaces the current count, so leave it empty when you only change other columns.

## Change the content model

```sh
bun run generate:types
bun run generate:importmap  # after adding an admin component
bun run migrate:create <name>
bun run migrate
```

Commit the migration. In production, migrations run when the app starts.

## Deploy

Build the image in CI or on your computer, not on the 2 GB server:

```sh
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://example.com -t <registry>/honeymoon .
```

On the server, put `docker-compose.prod.yml`, `Caddyfile` and a `.env` with `APP_IMAGE`, `DOMAIN`,
`POSTGRES_PASSWORD`, `PAYLOAD_SECRET`, `S3_BUCKET` and `S3_REGION` in one folder, then:

```sh
docker compose -f docker-compose.prod.yml up -d
```

On Vercel, connect a Neon database and a public Blob store to the project, then set `PAYLOAD_SECRET` and
`NEXT_PUBLIC_SITE_URL`. Vercel sets `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN` itself.

For password reset emails, add `RESEND_API_KEY` and `EMAIL_FROM` to `.env`. The sender's domain must be verified in Resend.

Create the owner account straight away: until one exists, anyone who opens `/admin` can create it.
