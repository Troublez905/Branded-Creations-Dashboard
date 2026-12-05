# Street Pulse — Studio Update Log 02 (`bc-streetpulse-update-02.MD`)

**Date:** December 4, 2026  
**Project:** Street Pulse (`Urban Art of the Streets` + `WallRanks`)  
**Live Production URL:** `https://streetpulse-sooty.vercel.app`  
**Repository:** `Troublez905/Street-Pulse` (`main`)  
**Studio:** Branded Creations (`Trouble & Casper`)

---

## Summary of Completed Upgrades

### 1. Public Access & Sponsor Outreach Readiness
- **Disabled Vercel Deployment Protection:** Updated Vercel project `streetpulse` (`ssoProtection: null`, `passwordProtection: null`) so local store owners, artists, photographers, and visitors can open `https://streetpulse-sooty.vercel.app` directly with no Vercel login wall.
- **35-Target Hamilton Local Business Outreach List:** Compiled verified addresses, phone numbers, emails/contact channels, and pitch angles across 35 Hamilton businesses in `docs/local-business-outreach-list.MD` (art supplies, print labs, skate/streetwear, cameras, breweries, venues, arts hubs, BIA, vinyl, coffee, tattoo, and barbershops).

### 2. Zero-Billing Interactive Street Map (Leaflet + OpenStreetMap)
- **Removed Google Maps JS API / Billing Requirement:** Replaced `@vis.gl/react-google-maps` with open-source **Leaflet + OpenStreetMap** (`src/components/LeafletStreetMap.tsx` + dynamic SSR-safe wrapper `src/components/StreetMap.tsx`).
- **3 Map Styles Included:** One-click switcher between **Dark** (CARTO Dark Matter), **Streets** (OpenStreetMap), and **Satellite** (Esri World Imagery) with zero API keys or billing cards needed.
- **Preserved Full Map Workflows:** Color-coded wall pins, gold sponsor store pins, click-anywhere wall pinning on `/submit`, dark-themed popups, and free external **"Directions in Google Maps"** links on every pin.

### 3. Landing Page Hierarchy, Spotlights & WallRanks Overhaul
- **Top #1 Creator Bio Spotlights:** Promoted side-by-side bio spotlights for the #1 Weekly/Monthly/Yearly Artist and #1 Photographer right beneath the hero banner, showing their `StreetAvatar`, real profile bio, specialty (`crewName` or `cameraGear`), stats, and up to 3 clickable thumbnails of their associated drops.
- **Homepage Top 5 WallRanks Leaderboards:** Added a 3-column Top 5 WallRanks block (`Artists` | `Photographers` | `Reviewers`) directly under the spotlights with an inline **Weekly / Monthly / Yearly** timeframe switcher and compact **Sponsor Prize Slot** callouts inside each card.
- **Upgraded `/leaderboard` Page:** Styled Championship Top 3 Podium Stage (`#2` cyan left, elevated `#1` gold center with crown, `#3` pink right), ranked Top 10 rows with progress bars, and a dedicated Sponsor Prize Slot strip.
- **Sticky Navigation Seam:** Added a 3px neon magenta-to-gold gradient top border and `Chakra Petch` uppercase typography to the sticky nav bar docked directly beneath `/brand/ui/header-skyline-banner.webp`.
- **Founding Beta Framing:** Added a clear Founding Beta Launch Preview callout above the landing feed inviting local Hamilton/Toronto/Niagara creators and the first 10 founding store partners.

### 4. Printable Media Kit, Founding Discount & Legal/Safety Pages
- **Printable `/media-kit` Pitch Route:** Created a clean print-to-PDF sponsorship deck (`/media-kit`) with live platform counters, audience breakdown, visual placement mockups (Dark Map Store Pin, WallRanks Prize Slot, Release Night Card), all 4 monthly/yearly CAD packages (`Community Sponsor $99`, `Street Supporter $249`, `Wall Champion $499`, `City Takeover $999`), brand safety statement, and direct contact info (`troublegolden905@gmail.com`, `365-324-6266`).
- **Founding Hamilton Partner Offer:** Highlighted **First 30 Days Free or 50% Off Month 1** (plus **In-Kind $50-$100 Gift Card / Prize Trade** option) for the first 10 Hamilton shops on `/sponsors`, `/media-kit`, and package cards.
- **Legal & Safety Footer Pages:** Added `/community-guidelines` (legal walls vs street sightings classification, no vandalism/doxxing policy, mural removal process), `/terms`, and `/privacy` (documenting automatic EXIF/GPS metadata stripping via Sharp and private account emails).

### 5. Analytics, Sponsor ROI Tracking, Alerts & Open Graph Preview
- **Vercel Web Analytics & Open Graph Card:** Added `@vercel/analytics/next` in `src/app/layout.tsx` and generated a branded `1200x630` preview image (`/brand/ui/og-street-pulse.png`) wired to `openGraph` and `twitter` metadata.
- **Sponsor ROI Click & View Telemetry:** Added `viewCount` and `clickCount` fields on `Sponsor` in `prisma/schema.prisma`, `/api/sponsors/track` (`VIEW`/`CLICK` counters for page impressions & map pin clicks), `/api/sponsors/[id]/go` (redirect click counter), and ROI metrics display inside `/admin`.
- **Live Sponsor Inquiry Email Alerts:** Added `notifyNewSponsorInquiry` (`src/lib/notifications.ts`) using the Resend REST API inside `POST /api/sponsors` so new sponsor submissions alert `troublegolden905@gmail.com` once `RESEND_API_KEY` is configured in Vercel env (non-blocking fallback when unset).
- **Google OAuth Production Readiness Check:** Verified `/api/auth/providers`, `/api/auth/csrf`, and `POST /api/auth/signin/google` redirect handoff cleanly against `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` on production.

---

## Remaining Optional Items for Launch Growth
1. Add `RESEND_API_KEY` to Vercel environment variables to activate live inbox alerts on `troublegolden905@gmail.com` when a shop applies online.
2. Connect a custom `.ca` or `.com` domain (e.g., `streetpulse.ca`) in Vercel Domains and add its matching OAuth redirect URI in Google Cloud Console.
3. Configure an R2/S3 bucket for unlimited community media uploads and populate authentic Hamilton/Toronto/Niagara mural photography as local crews onboard.
