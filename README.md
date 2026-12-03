# Castiel — Sales Studio website

Marketing site for **Castiel**, a sales agency for newly funded founders. Built with **React (Vite)**, an **Express** API and **MySQL**, plus an admin panel at **`/remote`** where every word, image, colour, link, step, number, blog post and lead can be edited. Nothing on the page is hard-coded.

## Quick start (local)

```bash
npm install
cp .env.example .env          # fill in your local MySQL details
# import database.sql into your local database (phpMyAdmin, TablePlus or: mysql -u USER -p DBNAME < database.sql)
npm run build                 # builds the React app into /dist
npm start                     # http://localhost:3000
```

For live-reload development: `npm run dev` (API on :3000, Vite on :5173 with a proxy).

## Admin panel

Open `https://your-domain.com/remote`

| | |
|---|---|
| Email | `admin@castiel.agency` |
| Password | `Castiel@Admin2026` |

**Change this password right after your first login** (Account & admins).

What you can edit:

- **Page content** (Brand & SEO, colours & font, header, hero, steps intro, results, blog section, final CTA, book-a-call form, footer)
- **Lists**: navigation & footer links, client logos, the "How it works" steps (accent colours, images, card text), results numbers, blog posts
- **Leads**: everything sent from the hero chat and the Book-a-call form, with status, notes and CSV export
- **Media library**: uploads are stored in MySQL, so they survive redeploys
- **Admins**: add or remove admin accounts

Tip: use `#book` as any button/link URL to open the Book-a-call form, `#how-it-works` / `#results` to scroll, or `/blog` for the blog.

## Project structure

```
server.js              Hostinger entry file (CommonJS loader, starts server/app.mjs)
server/app.mjs         Express app
server/                db pool, auth, admin schema, API routes (.mjs)
src/site/              public website (React)
src/admin/             admin panel at /remote (React, lazy-loaded)
public/brand/          Castiel SVG logo, mark, brand card, sample client logos
database.sql           full schema + demo content, import in phpMyAdmin
HOSTING_HOSTINGER.md   step-by-step deployment guide
```

## Images

The demo photos are hot-linked from **Unsplash** (free licence) and **Pexels** (free licence). Swap any of them from the admin, or upload your own. Pinterest and Freepik were not used: Pinterest pins are re-shares with no reuse licence, and Freepik needs attribution or a premium licence.

The client logos (Ledgerly, Orbitline, Kubo Health, Fernwood, Quantapay) are **fictional placeholders**. Replace them with real client logos before launch.

## Reset the password without the admin

```bash
npm run hash-password -- "NewPassword123"
```

Paste the output into `admins.password_hash` in phpMyAdmin.
