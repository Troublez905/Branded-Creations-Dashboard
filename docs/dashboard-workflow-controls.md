# Dashboard workflow controls

Prompt Studio presets, editing, comparison of up to 20 previous snapshots, search, completed-item archive, and archive restore are built into the dashboard. For GitHub issue creation review the full draft and target repo before choosing **Confirm and create issue**. GitHub issue creation and Vercel builds are external side effects.

Server-only configuration (see your hosting settings; never paste credentials into app content):
- GitHub repository reads use the server's optional GITHUB_TOKEN. Creation additionally requires STUDIO_ENABLE_GITHUB_WRITES=1 and a comma-separated STUDIO_GITHUB_WRITE_REPOS allowlist plus a least-privilege token with Issues write permission.
- Vercel deployment reads require VERCEL_TOKEN and the correct VERCEL_TEAM_ID. The build log preview requires STUDIO_ENABLE_VERCEL_LOGS=1; enable only for trusted studio members. Build scripts should never print secrets: pattern masking in the viewer is a fallback, not a guarantee.
- Preview redeploy is disabled unless STUDIO_ENABLE_VERCEL_REDEPLOY=1 and STUDIO_VERCEL_REDEPLOY_PROJECTS lists approved project names. The source deployment is re-checked on the server. Production redeploy is intentionally unavailable in this dashboard.
- Store secrets in server-side environment variables. Do not commit .env.local. Confirm which GitHub and Vercel projects the credentials can access before enabling these features.

[GitHub Issues API](https://docs.github.com/en/rest/issues/issues) · [Vercel deployments API](https://vercel.com/docs/rest-api/deployments/create-a-new-deployment) · [Vercel build events API](https://vercel.com/docs/rest-api/deployments/get-deployment-events)

