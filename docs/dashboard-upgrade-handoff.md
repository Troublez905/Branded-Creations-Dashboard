# Branded Creations Dashboard | Upgrade handoff

On this PC, run `npm run studio`, then open **http://127.0.0.1:3000**. This command is for personal use and binds to the PC only. Do not tunnel or share the port. For another port: `npm run studio -- 4317`.

## Local changes
- Dashboard branding, overview hero, portfolio covers, Prompt Studio art, social share image and install manifest.
- Local-only workspace scan and project file matching, Kanban and keyboard-friendly status controls, Studio Velocity, Saved Intel and Market Pulse.
- Five Prompt Studio presets, searchable archive and revision history. GitHub issue creation shows the exact draft and requires confirmation. Vercel build logs require access, and any redeploy is restricted to explicitly confirmed Preview operations.
- Private sign-in; browser-only fallback or optional Supabase multi-device sync. See dashboard-security-and-sync.md and dashboard-workflow-controls.md beside this file. The install manifest does not provide full offline operation.

## Verified locally

The production build and TypeScript check passed. Chrome at 1440 px and 390 px passed the overview, live links, Kanban, Prompt Studio presets, News Hub views and install manifest checks. All twelve PNGs returned HTTP 200. Their exact dimensions and SHA-256 digests are in [dashboard-graphics-manifest.csv](./dashboard-graphics-manifest.csv). Access and optimistic saves passed isolated disk and mocked Supabase tests. The runtime dependency audit reported zero vulnerabilities after a scoped PostCSS patch; fonts are self-hosted.

## Last checked on 2026-12-05 UTC
- Dashboard and Dopeboys: HTTP 200.
- Street Pulse and Pocket Drift: Vercel sign-in redirect.
- Troubles Trading Post: HTTP 500.
- The provided Vercel project badges are configured labels; Vercel did not allow this connection to verify internal project bindings or the Production/Preview variable inventory for the team.

## Before release
Treat the pasted Vercel token as exposed. Replace it through https://vercel.com/account/tokens using an expiring minimum-scope token. Enter values directly in authorized environments, never in chat. Test the replacement and dependent workflows before revoking the old token. Confirm VERCEL_TOKEN, VERCEL_TEAM_ID and GITHUB_USERNAME in Production and Preview, plus GITHUB_TOKEN where needed. Configure Preview and Production sign-in, isolation and rate limiting separately. For Supabase sync, apply the supplied SQL only in the intended project, configure server-only connection values and test with synthetic data before promotion. Preserve a backup of the existing studio state.

