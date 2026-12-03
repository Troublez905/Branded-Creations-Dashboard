# Branded Creations - Dashboard

Unified studio command center for **Branded Creations** (Casper & Trouble) — built with Next.js 15 App Router, TypeScript, and Tailwind CSS v4.

## Features

- **Command Center Overview**: Studio-wide completion %, Done vs To-Do breakdown, Focus Priorities, Category Health, live Local Workspace Newest Files scanner, and latest GitHub commit stream.
- **Projects & % Variables**: Track every active Branded Creations project (`Crown Capz - Street Art Battlegrounds`, `Concrete Kingz - S01 Genesis Set`, `Street Pulse & Wall Rank`, `Crown Capz - Founders Set & Comics`, `Troubles Trading Post`, `Dope Boyz — Street Shooters`, `Pocket Drift`, and custom projects) with Auto or Manual % sliders, 4 discipline sliders (`Art/3D %`, `Code %`, `QA %`, `Deploy Readiness %`), Done/To-Do/Blocked tasks, Improvement Radar, and Newest Additions log.
- **Prompt & Change Request Studio**: Write out features, bug fixes, visual/3D changes, lore scripts, or Ghost agent briefs, copy formatted Markdown briefs in one click, or convert prompts straight into project tasks.
- **Live News & Intel Hub**: Pull live Tech, Crypto, AI, and Game Dev headlines — plus add any custom news topic tab and turn any story directly into a Prompt Studio brief.
- **GitHub & Vercel Ops**: Live repository & commit sync for `Troublez905`, live Vercel deployment status panel for `branded-creations`, and built-in quick deploy commands.
- **Quick Capture (`Ctrl+K`) + Export/Import**: Capture tasks, prompts, or improvements from anywhere, copy a Markdown Studio Status Report, and export/import JSON backups.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables (`.env.local` or Vercel Project Settings)

Copy `.env.example` to `.env.local` and configure:

- `GITHUB_USERNAME=Troublez905`
- `GITHUB_TOKEN=` *(optional for public repos; required for private repos & higher rate limits)*
- `VERCEL_TOKEN=` *(from https://vercel.com/account/tokens — enables live Vercel project & deployment monitoring)*
- `VERCEL_TEAM_ID=team_5GUqQSRO2AxC4jHzUF4mH7xQ`
- `LOCAL_WORKSPACE_ROOT=..` *(local mode only — scans sibling Branded Creations project folders for newest files)*

## Push to GitHub & Deploy to Vercel

```bash
git add .
git commit -m "Initial Branded Creations - Dashboard"
git push -u origin main
vercel --prod
```
