# Street Pulse — December 4 Priority To-Do List (20 High-Impact Upgrades)

A structured roadmap of 20 concrete upgrades to elevate Street Pulse (`https://streetpulse-sooty.vercel.app`) from Founding Beta into a polished, sponsor-ready regional platform.

---

### A. Launch & Public Trust Ops
1. **Authorize Live Google OAuth Callback in Google Cloud Console (`green-orb-363921`):** Ensure `https://streetpulse-sooty.vercel.app/api/auth/callback/google` and custom domain callbacks are registered and publish the OAuth consent screen so any external user can sign in cleanly.
2. **Connect Custom Domain (`streetpulse.ca` / `streetpulseart.com`):** Bind a clean custom domain in Vercel Domains and update `NEXTAUTH_URL` so sponsor outreach links carry top-tier credibility.
3. **Provision `BLOB_READ_WRITE_TOKEN` in Vercel Env:** Enable Vercel Blob cloud object storage so high-resolution murals and photography galleries serve from global CDN URLs rather than base64 Postgres payloads.
4. **Configure Live `RESEND_API_KEY` Email Alerts:** Add `RESEND_API_KEY` in Vercel so sponsor inquiries and invoice requests land in `troublegolden905@gmail.com` immediately.
5. **Seed Authentic Hamilton, Toronto & Niagara Photography:** Replace placeholder SVGs on initial featured walls with real legal-wall photography from James St N, Graffiti Alley Toronto, and Niagara legal zones (with creator permission).

### B. Community Engagement & Retention
6. **Wall History & "Buffed / Archived" Timelines (`/spot/[id]`):** Preserve chronological photo layers on every wall pin when older murals get painted over or buffed. *(Shipping in current release)*
7. **Achievement Badges & Notification Bell:** Award profile and comment badges (*Wall King*, *Street Lens*, *Culture Voice*, *Top 10 Crew*, *Release Night*) and notify users on ratings, helpful likes, comments, and photo credits. *(Shipping in current release)*
8. **Wall Battles & City Clash (`/battles`):** Monthly themed battles pitting Hamilton vs. Toronto vs. Niagara Falls crews against each other with sponsor prize pools. *(Shipping in current release)*
9. **Crew Profiles & Collective Pages (`/crews/[slug]`):** Let artists form multi-member crews (e.g., *404 KiDZ*) with shared crew bios, combined WallRanks scores, and roster tags.
10. **Pulse Passport & Wall Check-Ins:** Let photographers and fans earn city stamps by checking in or uploading fresh angles at verified mapped walls.

### C. Sponsorships & Monetization
11. **Direct Invoice & Stripe Checkout Flow (`/about#invest`):** Allow local stores to submit one-click invoice requests or launch Stripe Checkout links with reference codes tracked in `/admin`. *(Shipping in current release)*
12. **Sponsor Coupon Codes & QR Redemption Cards:** Generate printable shop QR table tents linking customers from local stores onto Street Pulse and tracking coupon redemptions for sponsors.
13. **Monthly Sponsor ROI PDF Report Export:** One-click button in `/admin` generating a clean monthly summary card (*views, map pin clicks, Top 10 prize winners, Release Night attendance*) to email sponsors.
14. **Sponsored "Wall of the Week" Feature Card:** Paid add-on slot highlighting a commissioned storefront mural at the top of City Feed and `/news`.
15. **Self-Serve Sponsor Asset Upload:** Let approved partners upload their store logo, promo banner, and current giveaway code directly inside a Sponsor Portal.

### D. Media, Mobile UX & Performance
16. **PWA Install Prompt & Mobile Home-Screen Icons:** Add `manifest.webmanifest` + app icons so street photographers can save Street Pulse like a native camera-upload app on iOS/Android.
17. **Side-by-Side Mural Comparison Slider:** Interactive before/after slider on `/spot/[id]` so users can drag between last year's mural and the latest piece on the same wall.
18. **Multi-Image Carousel Posts:** Support 2–5 detail shots (wide wall shot + close-up can control + angle shot) in a single post submission.
19. **Full-Text Search & Style Tag Directory:** Instant search bar across artists, spots, neighborhoods, and style tags (*Wildstyle, Burner, Throw-Up, Stencil, Character*).
20. **Automated Moderation Queue & Profanity/DMCA Fast-Track:** Upgrade `/admin` with instant blur/hide toggles, automated duplicate-upload detection, and one-click takedown audit logs.
