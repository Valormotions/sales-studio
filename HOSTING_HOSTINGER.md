# Hosting Castiel on Hostinger

This app is a **Node.js (Express) web app** with a **MySQL** database. On Hostinger it runs as a *Node.js Web App* in hPanel.

> **Plan required:** Node.js Web Apps are available on **Business Web Hosting** and **Cloud** (Startup, Professional, Enterprise, Enterprise Plus). Premium/Single plans cannot run it; use a VPS or upgrade.

---

## 1. Create the MySQL database

1. hPanel → **Websites** → your site → **Databases** → **Management**.
2. Create a new database + user. Write down:
   - Database name, e.g. `u123456789_castiel`
   - Username, e.g. `u123456789_castiel`
   - Password
3. Click **Enter phpMyAdmin** next to the new database.

## 2. Import the database (phpMyAdmin)

1. In phpMyAdmin, click your database name in the left sidebar (make sure it is selected).
2. Open the **Import** tab.
3. **Choose file** → select `database.sql` from this repo.
4. Leave the defaults (format: SQL, character set: utf-8) and click **Import** / **Go**.
5. You should see "Import has been successfully finished" and 9 tables:
   `admins, settings, links, client_logos, features, stats, blog_posts, leads, media`.

> ⚠️ Re-importing `database.sql` later **drops and recreates** every table and resets all content. Only re-import on a fresh install.

## 3. Deploy the app

### Option A — from GitHub (recommended, auto-deploys on every push)

1. hPanel → **Websites** → **Add Website** → **Node.js Web App** (may be labelled *Push your code, we host it*).
2. Choose **Import Git repository** → connect GitHub → pick **`Valormotions/sales-studio`**, branch **`main`**.
   - If the repo doesn't show up, update the Hostinger GitHub app's repository permissions on GitHub to include it.
3. Build settings:

   | Field | Value |
   |---|---|
   | Framework preset | **Express** (or **Other** if not detected) |
   | Node.js version | **20** or **22** |
   | Root directory | `/` (leave default) |
   | Build command | `npm run build` |
   | Output directory | leave blank |
   | Entry file | **`server.js`** |
   | Package manager | npm |

4. **Environment variables** — add these (or use *Import from .env*):

   | Key | Value |
   |---|---|
   | `DB_HOST` | `127.0.0.1` ← **not** `localhost` |
   | `DB_PORT` | `3306` |
   | `DB_USER` | your DB username |
   | `DB_PASSWORD` | your DB password |
   | `DB_NAME` | your DB name |
   | `JWT_SECRET` | any long random string (e.g. 40+ characters) |
   | `NODE_ENV` | `production` |

5. Click **Deploy**. When the build finishes, open your domain.

### Option B — upload a .zip

1. Download the repo as a zip **without** `node_modules` and `.git`.
2. hPanel → **Add Website** → **Node.js Web App** → **Upload your website files** → upload the zip.
3. Use the same build settings and environment variables as above → **Deploy**.

## 4. Check it works

1. Visit `https://your-domain.com/api/health`. You should see:
   ```json
   { "ok": true, "database": "connected", "build": "found" }
   ```
2. Visit `https://your-domain.com` → the website.
3. Visit `https://your-domain.com/remote` → admin login:
   - Email: `admin@castiel.agency`
   - Password: `Castiel@Admin2026`
4. **Immediately** go to **Account & admins** and change the email and password.

## 5. Connect your domain

hPanel → your Node.js app → **Domains** → connect your custom domain, then point the domain's DNS to Hostinger (nameservers `ns1.dns-parking.com` / `ns2.dns-parking.com`, or the A record shown in hPanel). SSL is issued automatically.

## 6. Updating the site

- **Content** (text, images, colours, posts, steps, logos): edit in `/remote`. No redeploy needed.
- **Code**: push to `main` → Hostinger rebuilds automatically (Option A). For Option B, upload a new zip.
- **Environment variables**: after changing them, click **Save and redeploy**.
- Something broke? hPanel → **Deployments** → **instant rollback** to the previous build.

---

## Troubleshooting (avoiding error 500 / 503)

The app never shows a blank 500. Problems return a clear JSON message, and `/api/health` tells you what's wrong.

| Symptom | Fix |
|---|---|
| Hostinger page **"503 Service Unavailable — The server is temporarily busy"** | The Node process didn't start or hit the plan's limits. 1) Make sure **Entry file = `server.js`** and **Build command = `npm run build`**. 2) Open **Runtime logs** and look for `Castiel running on …` or `[castiel] Failed to start`. 3) Click **Running → Restart** (or redeploy). Old deployments can leave copies running that use up the plan's process limit. 4) If you deployed both `domain.com` and `www.domain.com` as separate apps, each one uses a process. Keep one and redirect the other. 5) Check hPanel → **Resource usage**. If processes/memory hit the red line, stop other Node apps or upgrade. |
| `/api/health` → `ER_ACCESS_DENIED_ERROR` | Wrong `DB_USER`/`DB_PASSWORD`, or the user isn't assigned to the database. Re-check in hPanel → Databases. |
| `/api/health` → `ECONNREFUSED` | `DB_HOST` must be **`127.0.0.1`**. Node resolves `localhost` to IPv6 `::1`, which Hostinger's MySQL user isn't granted. |
| `/api/health` → `ER_BAD_DB_ERROR` | `DB_NAME` is wrong. Include the `u123456789_` prefix. |
| Site says "We'll be right back" / API says "import database.sql" | Tables are missing. Re-do step 2. |
| `/api/health` → `"build": "missing"` | Build command isn't `npm run build`, or the build failed. Check **Deployments → Build logs**. |
| Admin keeps logging out | Set a fixed `JWT_SECRET` env var and redeploy. |
| Image upload fails "too large" | Max is 5 MB. Compress the image (e.g. squoosh.app) or set `UPLOAD_MAX_MB`. |
| Env var changes not applied | Click **Save and redeploy**, or **Restart** under the three-dot menu. |
| First visit after a quiet period is slow | Normal. Hostinger sleeps idle Node apps and wakes them on the next request. |

Runtime errors appear in hPanel → your app → **Runtime logs**.

## Notes

- **Uploads are stored in MySQL** (the `media` table). Hostinger replaces the app folder on every deploy, so files saved to disk would disappear. Database storage keeps them safe.
- **Backups**: hPanel → Databases → back up the database regularly. It holds all your content, leads and uploads.
- Want to run on a **VPS** instead? Install Node 20+, MySQL and PM2, then `npm install && npm run build && pm2 start server.js --name castiel`, with Nginx proxying to port 3000.
