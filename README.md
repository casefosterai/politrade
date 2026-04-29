# politrade

Live at: https://politrade.casefoster.ai

Leaderboard ranking U.S. House politicians by the realized return of their
disclosed stock trades, measured from the date each trade became public.

## What it does

Reads a `returns.json` data file produced by the
[`house-trade-scraper`](https://github.com/casefosterai/house-trade-scraper)
repo and renders:

- A homepage leaderboard of qualifying politicians (≥5 closed positions),
  sortable by closed return / open mark-to-market / trade volume.
- An `/all` page with every politician with any disclosed trades.
- A detail page per politician showing closed positions, open positions,
  unmatched sales, and trades excluded from the math.
- A search bar in the header for fast lookup.

## How the data flows

```
house-trade-scraper repo
    └── data/returns.json   (updated twice daily by GitHub Actions cron)
        ↓
        fetched at build time via raw.githubusercontent.com
        ↓
politrade repo (this one)
    └── pre-rendered HTML
        ↓
politrade.casefoster.ai (Vercel)
```

The webapp is a static export — every page is fully prerendered HTML at
build time. No runtime backend, no database, no API routes.

## Setup

You need Node.js 18+ and npm.

    npm install
    npm run dev

Open http://localhost:3000.

## Test on your phone

Find your laptop's local IP (`ifconfig | grep 'inet '` on macOS — look for
the 192.168.x.x address). Visit `http://[your-ip]:3000` on your phone on
the same WiFi. Mobile Safari reveals iOS-specific issues that desktop
Chrome hides.

## Build

    npm run build

Outputs static HTML/CSS/JS to `out/`. This is what Vercel serves.

## Deploy

This repo is meant to be connected to a Vercel project that auto-deploys
on every push to `main`.

### First-time Vercel setup

1. Push this repo to GitHub.
2. Go to https://vercel.com → "Add New" → "Project" → import the
   `casefosterai/politrade` repo.
3. Framework preset should auto-detect as Next.js. Leave defaults.
4. Click "Deploy". First build takes ~2 minutes.
5. Once deployed, go to the project's Settings → Domains → add
   `politrade.casefoster.ai`.
6. In Namecheap (or wherever your DNS lives for casefoster.ai), add a
   `CNAME` record:
   - Host: `politrade`
   - Value: `cname.vercel-dns.com`
   - TTL: Automatic
7. Wait 5-30 minutes for DNS propagation. Vercel will issue an SSL cert
   automatically once the CNAME resolves.

### Triggering rebuilds when data updates

The webapp doesn't auto-rebuild when the scraper updates `returns.json`.
To trigger a rebuild on data changes, set up a Vercel Deploy Hook:

1. In Vercel project → Settings → Git → Deploy Hooks → "Create Hook".
2. Name it "Scraper update", branch `main`. Copy the URL.
3. In the `house-trade-scraper` repo, edit `.github/workflows/scrape.yml`
   to add a final step:

   ```yaml
   - name: Trigger Politrade rebuild
     if: success()
     run: curl -X POST "${{ secrets.POLITRADE_DEPLOY_HOOK }}"
   ```

4. Add the deploy hook URL as a repo secret in `house-trade-scraper`:
   Settings → Secrets and variables → Actions → New repository secret →
   name `POLITRADE_DEPLOY_HOOK`, value the URL.

Now whenever the scraper cron runs and finds new data, it'll ping Vercel
to rebuild this site.

## Project structure

    app/
      layout.tsx               Root layout (header, footer, badge)
      page.tsx                 Homepage with leaderboard
      all/page.tsx             /all directory page
      politician/[slug]/page.tsx   Per-politician detail page
      globals.css              Global styles, fonts, base layer
    components/
      Header.tsx               Site header (logo + nav + search)
      Footer.tsx               Site footer with attribution
      Leaderboard.tsx          Sortable leaderboard table (client)
      SearchBar.tsx            Politician search dropdown (client)
      CasefosterBadge.tsx      Cross-app casefoster.ai badge
    lib/
      data.ts                  Data fetching from scraper repo
      types.ts                 TypeScript types matching returns.json
      format.ts                Formatting helpers
    public/
      manifest.json            PWA manifest
      apple-touch-icon.png     iOS home-screen icon (180x180)
      icon-192.png             PWA icon (192x192)
      icon-512.png             PWA icon (512x512)
    next.config.js             Static export config
    tailwind.config.ts         Custom palette + fonts
    tsconfig.json              TypeScript config

## Icons

These need to be created and dropped into `public/`:
- `apple-touch-icon.png` — 180×180, used by iOS for "Add to Home Screen".
- `icon-192.png` — 192×192, PWA icon.
- `icon-512.png` — 512×512, PWA icon.

Suggested visual: a minimal "P" mark in the gold accent (#D4AF37) on the
dark ink-950 background (#0A0A0C).

## Common deploy gotchas

- **DNS takes time.** After adding the CNAME, Vercel needs the lookup to
  resolve before it can issue SSL. Allow 30 minutes before troubleshooting.
- **Build fails with "Failed to fetch returns.json".** Means the scraper
  repo's `returns.json` is missing or the URL is wrong. Verify the file
  exists at `https://raw.githubusercontent.com/casefosterai/house-trade-scraper/main/data/returns.json`.
- **TypeScript errors on `returns.json` shape changes.** If the scraper
  changes its output schema, update `lib/types.ts` to match — the build
  will tell you exactly what's wrong.

## Git identity

Set commit identity for this repo to the casefosterai account:

    git config user.name "casefosterai"
    git config user.email "casekfoster@gmail.com"
