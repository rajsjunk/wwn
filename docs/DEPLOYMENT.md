# Deploying WWN to production

This guide walks you through deploying WWN to a **live URL** you can open in Safari on your Mac.

**Recommended stack:** [Vercel](https://vercel.com) (app) + [Neon](https://neon.tech) (PostgreSQL). Both have free tiers and work well with Next.js.

---

## Overview

| Component | Service | Why |
|-----------|---------|-----|
| Web app | Vercel | Built for Next.js, automatic HTTPS, Git deploys |
| Database | Neon | Serverless Postgres, free tier, works with Drizzle |
| DNS (optional) | Your domain → Vercel | Custom URL like `app.yourstudio.com` |

---

## Part 1: Create the database (Neon)

1. Go to [https://neon.tech](https://neon.tech) and sign up (GitHub login is fine).
2. Click **New Project**.
3. Name it `wwn-production`, pick a region close to your users.
4. On the project dashboard, copy the **connection string** (starts with `postgresql://`).
   - Use the **pooled** connection string if offered (better for serverless).
   - Ensure it includes `?sslmode=require` at the end.

Keep this tab open — you'll need `DATABASE_URL` in a moment.

---

## Part 2: Generate secrets

On your Mac, open **Terminal** and run:

```bash
openssl rand -base64 32
```

Copy the output — this is your `BETTER_AUTH_SECRET`. Store it somewhere safe (password manager).

---

## Part 3: Deploy to Vercel

### 3a. Push your code to GitHub

If the app isn't merged to `main` yet, deploy from branch `cursor/role-hierarchy-6181`:

```bash
cd ~/wwn
git push origin cursor/role-hierarchy-6181
```

### 3b. Import project in Vercel

1. Go to [https://vercel.com](https://vercel.com) and sign up / log in with **GitHub**.
2. Click **Add New… → Project**.
3. Import the **`rajsjunk/wwn`** repository.
4. Configure the project:

| Setting | Value |
|---------|-------|
| **Framework Preset** | Next.js |
| **Root Directory** | `apps/web` (click Edit, set to `apps/web`) |
| **Build Command** | *(leave default — uses `apps/web/vercel.json`)* |
| **Install Command** | *(leave default)* |

5. Expand **Environment Variables** and add:

| Name | Value |
|------|-------|
| `DATABASE_URL` | Your Neon connection string |
| `BETTER_AUTH_SECRET` | Output from `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | `https://PLACEHOLDER.vercel.app` *(update after first deploy)* |
| `NEXT_PUBLIC_APP_URL` | Same as `BETTER_AUTH_URL` |
| `NODE_ENV` | `production` |

6. Click **Deploy** and wait for the build to finish (~2–5 minutes).

### 3c. Update URLs after first deploy

Vercel assigns a URL like `https://wwn-abc123.vercel.app`.

1. In Vercel → your project → **Settings → Environment Variables**
2. Update `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to your real Vercel URL (with `https://`).
3. Go to **Deployments** → click **⋯** on the latest → **Redeploy** (so auth cookies use the correct domain).

### 3d. Verify

Open in Safari:

- `https://your-app.vercel.app` — landing page
- `https://your-app.vercel.app/api/health` — should return `{"status":"ok","database":"connected",...}`
- `https://your-app.vercel.app/signup` — create a workspace

---

## Part 4: Custom domain (optional)

1. Vercel → **Settings → Domains**
2. Add your domain (e.g. `app.yourbusiness.com`)
3. Add the DNS records Vercel shows at your domain registrar
4. Update `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to `https://app.yourbusiness.com`
5. Redeploy

---

## Alternative: Self-hosted with Docker (VPS)

For a single server (DigitalOcean, AWS EC2, etc.):

```bash
# On the server
git clone https://github.com/rajsjunk/wwn.git
cd wwn
git checkout cursor/role-hierarchy-6181

cp .env.production.example .env
# Edit .env — set POSTGRES_PASSWORD, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_APP_URL

docker compose -f docker-compose.prod.yml up -d --build
```

Put **Caddy** or **nginx** in front with HTTPS (Let's Encrypt).

---

## Environment variables reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string (SSL in production) |
| `BETTER_AUTH_SECRET` | Yes | 32+ char random secret |
| `BETTER_AUTH_URL` | Yes | Public app URL with `https://` |
| `NEXT_PUBLIC_APP_URL` | Yes | Same as above (exposed to browser) |
| `NODE_ENV` | Yes | `production` |

---

## Migrations

Migrations run automatically during the Vercel build (`pnpm build:production` → `pnpm db:migrate`).

To run manually against production:

```bash
DATABASE_URL="your-neon-url" pnpm db:migrate
```

---

## Troubleshooting

### Build fails on Vercel: "DATABASE_URL is required"

Add `DATABASE_URL` in Vercel environment variables **before** deploying. Apply to **Production**, **Preview**, and **Development**.

### Login works locally but not on Vercel

- `BETTER_AUTH_URL` must exactly match your live URL (including `https://`, no trailing slash).
- Redeploy after changing env vars.

### `/api/health` returns `database: disconnected`

- Check Neon project is active (not suspended on free tier).
- Verify `DATABASE_URL` uses SSL (`?sslmode=require`).
- Check Neon **IP allowlist** if enabled (allow all for Vercel serverless).

### Monorepo build errors

Confirm **Root Directory** is set to `apps/web` in Vercel project settings.

---

## CI (GitHub Actions)

Every push runs lint, test, and build. See `.github/workflows/ci.yml`.

---

## Security checklist before going live

- [ ] Strong `BETTER_AUTH_SECRET` (not the example value)
- [ ] HTTPS only (`BETTER_AUTH_URL` uses `https://`)
- [ ] Database credentials not committed to git
- [ ] Neon database in same region as Vercel deployment when possible
- [ ] Review Vercel deployment protection if the app is not public yet
