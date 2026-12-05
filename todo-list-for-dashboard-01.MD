# Branded Creations - Dashboard — Upgrade & To-Do List (v01)

Actionable checklist for Casper, Trouble, or any AI coding agent working on `Branded Creations - Dashboard` (`https://github.com/Troublez905/Branded-Creations-Dashboard` / `https://bcdashboard-ochre.vercel.app`).

---

## P0 — Security, Deployment & Live Connections

- [ ] **Verify Production Environment Variables on Vercel (`bc_dashboard`)**
  - Confirm `VERCEL_TOKEN`, `VERCEL_TEAM_ID=team_5GUqQSRO2AxC4jHzUF4mH7xQ`, and `GITHUB_USERNAME=Troublez905` (plus optional `GITHUB_TOKEN`) are set in Vercel Project Settings → Environment Variables for Production and Preview.
- [ ] **Rotate Pasted Vercel Token**
  - Generate a fresh token at `https://vercel.com/account/tokens`, update `.env.local` and Vercel Environment Variables, then revoke the old token.
- [ ] **Add Live Production URLs to Seeded Projects**
  - Update `src/lib/seed-data.ts` so each deployed project includes its live `liveUrl` and `vercelProject` badge (e.g., `streetpulse-branded-creations.vercel.app`, `troubles-trading-post.vercel.app`, `0-dopeboyz-game.vercel.app`, `pocket-drift-branded-creations.vercel.app`, `bcdashboard-ochre.vercel.app`) and render clickable "Open Live Site" buttons on project cards.

---

## P1 — Visuals, Graphics & Brand Identity

- [ ] **Integrate Generated Graphics from `graphics-for-dashboard-01.MD`**
  - Once assets are placed in `public/graphics/`, wire:
    - `bc-logo.png` into the sidebar header (`src/components/DashboardShell.tsx`) and app icon/favicon (`src/app/layout.tsx`).
    - `hero-banner.png` as a subtle dark glass banner in `src/components/OverviewSection.tsx`.
    - `og-cover.png` into Next.js `openGraph` & `twitter` metadata in `src/app/layout.tsx`.
    - `card-*.png` project banners into `src/components/ProjectsSection.tsx` and `src/components/OverviewSection.tsx` cards with dark gradient overlays for crisp text readability.
    - `prompt-studio-bg.png` into the Prompt Studio composer header (`src/components/PromptStudioSection.tsx`).
- [ ] **Add Custom Favicon & PWA Web Manifest**
  - Add `src/app/manifest.ts` so the dashboard can be installed as a desktop/mobile app shortcut on Windows, iOS, or Android.

---

## P2 — Cloud Persistence & Multi-Device Sync

- [ ] **Upgrade State Storage to Supabase or Vercel Postgres / Redis**
  - Currently `/api/state` writes to local `data/dashboard-state.json` on desktop and falls back to browser `localStorage` on Vercel.
  - Add an optional cloud database adapter (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` or `REDIS_URL`) in `src/app/api/state/route.ts` so edits made on desktop, laptop, or phone sync automatically across all devices.
- [ ] **Add Simple PIN / Auth Gate for Public Vercel Deployment**
  - Protect write actions (`PUT /api/state`) with a lightweight studio passcode or Vercel Authentication / Clerk so random visitors cannot edit your dashboard state if the URL is shared.

---

## P3 — Smarter GitHub, Vercel & Prompt Studio Workflows

- [ ] **One-Click "Trigger Redeploy" & Build Log Viewer in Vercel Tab**
  - Add `POST /api/vercel/redeploy` and deployment error log preview in `src/components/GitHubVercelSection.tsx` so failed builds can be diagnosed and redeployed straight from the dashboard.
- [ ] **GitHub Issues & Pull Requests Panel + Quick Issue Creator**
  - Extend `src/app/api/github/route.ts` to fetch open Issues/PRs per repo and add a button in `PromptStudioSection.tsx` to **"Create GitHub Issue from Prompt"** directly on the target repository.
- [ ] **Prompt Templates & Reusable Presets**
  - Add one-click starter templates in `PromptStudioSection.tsx` (e.g., *Unity 3D Feature Spec*, *NFT Metadata Audit*, *Next.js UI Upgrade*, *Pine Script v6 Strategy Brief*, *YouTube Short Script*).
- [ ] **Prompt History & Diff Tracking**
  - Allow editing saved prompts in place and archiving completed prompts into a searchable log.

---

## P4 — News Hub, Analytics & Studio Quality-of-Life

- [ ] **Crypto Price & Market Pulse Strip in News Hub**
  - Add a compact live ticker bar (BTC, ETH, SOL, + customizable symbols via CoinGecko public API) at the top of `src/components/NewsHubSection.tsx` to pair with Crypto news and `Troubles Trading Post`.
- [ ] **Bookmark / Save Important News Articles**
  - Add a "Saved Intel" tab in `NewsHubSection.tsx` so key tech/crypto articles stay pinned even as live feeds refresh.
- [ ] **Visual Analytics & Velocity Charts**
  - Add a Studio Velocity panel showing tasks completed per week, `%` progress comparison bar chart across all projects, and oldest unaddressed blockers.
- [ ] **Drag-and-Drop Kanban View for Project Tasks**
  - Add a toggle in `ProjectsSection.tsx` to switch between the compact checklist view and a 4-column Kanban board (`To-Do` | `In Progress` | `Blocked` | `Done`).
- [ ] **Auto-Match Local Workspace Files to Project Cards**
  - In `src/components/ProjectsSection.tsx`, show the latest real files from `/api/local-scan` filtered specifically to each project's `localFolder` right inside that project's detail view.
