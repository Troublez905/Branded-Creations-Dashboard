import type { DashboardState, StudioProject } from "./types";

export const DEFAULT_PROJECT_COVERS: Record<string, string> = {
  "branded-dashboard": "/graphics/hero-banner.png",
  "crown-capz-sab": "/graphics/card-crown-capz.png",
  "concrete-kingz-s01": "/graphics/card-concrete-kingz.png",
  "street-pulse": "/graphics/card-street-pulse.png",
  "crown-capz-founders": "/graphics/card-crown-capz.png",
  "troubles-trading-post": "/graphics/card-trading-post.png",
  "dopeboyz-street-shooters": "/graphics/card-dopeboyz.png",
  "pocket-drift": "/graphics/card-pocket-drift.png",
};

export function getProjectCoverImage(project: StudioProject): string | undefined {
  return project.coverImage || DEFAULT_PROJECT_COVERS[project.id];
}

export function computeProjectProgress(project: StudioProject): number {
  if (project.progressMode === "manual") {
    return Math.max(0, Math.min(100, Math.round(project.manualProgress)));
  }
  if (!project.tasks.length) {
    const m = project.metrics;
    return Math.round(
      (m.artProgress + m.codeProgress + m.qaProgress + m.deployReadiness) / 4
    );
  }
  const doneCount = project.tasks.filter((t) => t.status === "done").length;
  const inProgressCount = project.tasks.filter(
    (t) => t.status === "in_progress"
  ).length;
  const weighted = doneCount + inProgressCount * 0.45;
  return Math.max(0, Math.min(100, Math.round((weighted / project.tasks.length) * 100)));
}

export const INITIAL_DASHBOARD_STATE: DashboardState = {
  version: 1,
  lastSavedAt: "2026-12-03T16:00:00.000Z",
  settings: {
    githubUsername: "Troublez905",
    dashboardRepo: "Troublez905/Branded-Creations-Dashboard",
    vercelTeamSlug: "branded-creations",
    vercelTeamId: "team_5GUqQSRO2AxC4jHzUF4mH7xQ",
    focusPriorities: [
      "Deploy Branded Creations - Dashboard to GitHub & Vercel",
      "Advance Concrete Kingz S01 Genesis Set metadata & final renders",
      "Tighten Crown Capz - Street Art Battlegrounds core Unity loop",
    ],
  },
  newsTopics: [
    {
      id: "topic-tech",
      label: "Tech & Dev",
      query: "technology software startup nextjs vercel",
      category: "Tech",
      enabled: true,
    },
    {
      id: "topic-crypto",
      label: "Crypto & Web3",
      query: "bitcoin ethereum solana crypto market",
      category: "Crypto",
      enabled: true,
    },
    {
      id: "topic-ai",
      label: "AI & Agents",
      query: "artificial intelligence LLM agents coding",
      category: "AI",
      enabled: true,
    },
    {
      id: "topic-gamedev",
      label: "Game Dev & 3D",
      query: "unity unreal blender indie game development",
      category: "Game Dev",
      enabled: true,
    },
  ],
  prompts: [
    {
      id: "prompt-1",
      title: "Connect Vercel Deployment & Env Secrets",
      projectId: "branded-dashboard",
      kind: "Feature Prompt",
      priority: "critical",
      status: "queued",
      body: "Push Branded Creations - Dashboard to Troublez905/Branded-Creations-Dashboard, link to Vercel team branded-creations, and configure GITHUB_TOKEN + VERCEL_TOKEN environment variables so live repo commits and deployment logs stream automatically.",
      targetFiles: ".env.local, src/app/api/vercel/route.ts, src/app/api/github/route.ts",
      createdAt: "2026-12-03T15:50:00.000Z",
      updatedAt: "2026-12-03T15:50:00.000Z",
    },
    {
      id: "prompt-2",
      title: "District 1 Spray-Tag Surface Shader & Wall Combo Meter",
      projectId: "crown-capz-sab",
      kind: "Visual / 3D Change",
      priority: "high",
      status: "draft",
      body: "Upgrade the URP spray-paint decal projection on District 1 brick walls so Living Graffiti Tools leave crisp layered drips with emissive edge highlights when combo streak exceeds 3x.",
      targetFiles: "Unity-StreetArt Battlegrounds [Game]/Assets/Shaders/",
      createdAt: "2026-12-02T19:15:00.000Z",
      updatedAt: "2026-12-02T19:15:00.000Z",
    },
    {
      id: "prompt-3",
      title: "Concrete Kingz S01 Rarity Audit & Metadata Check",
      projectId: "concrete-kingz-s01",
      kind: "Ghost Agent Task",
      priority: "high",
      status: "queued",
      body: "Run a deterministic rarity distribution report across Concrete Kingz S01 Genesis Set traits, verify transparent edge cleanliness, and confirm JSON metadata matches final image filenames 1:1.",
      targetFiles: "NFT Project- Concrete Kingz - s01 - Genesis Set/",
      createdAt: "2026-12-03T14:40:00.000Z",
      updatedAt: "2026-12-03T14:40:00.000Z",
    },
  ],
  projects: [
    {
      id: "branded-dashboard",
      liveUrl: "https://bcdashboard-ochre.vercel.app/",
      vercelProject: "bc_dashboard",
      name: "Branded Creations - Dashboard",
      tagline: "Unified studio command center for projects, prompts, live news, GitHub & Vercel ops.",
      category: "AI & Tools",
      status: "Active",
      accent: "#C6FF00",
      progressMode: "auto",
      manualProgress: 75,
      metrics: {
        artProgress: 85,
        codeProgress: 80,
        qaProgress: 65,
        deployReadiness: 70,
      },
      localFolder: "Branded Creations - Dashboard",
      githubRepo: "Troublez905/Branded-Creations-Dashboard",
      owner: "Casper & Trouble",
      updatedAt: "2026-12-03T16:05:00.000Z",
      tasks: [
        {
          id: "bc-t1",
          title: "Scaffold Next.js 15 App Router & Branded Creations dark UI",
          status: "done",
          priority: "critical",
          createdAt: "2026-12-03T16:00:00.000Z",
          completedAt: "2026-12-03T16:05:00.000Z",
        },
        {
          id: "bc-t2",
          title: "Build Project % Tracker, Improvements Radar & Prompt Studio",
          status: "done",
          priority: "high",
          createdAt: "2026-12-03T16:00:00.000Z",
          completedAt: "2026-12-03T16:05:00.000Z",
        },
        {
          id: "bc-t3",
          title: "Connect live GitHub & Vercel API routes + local workspace scanner",
          status: "in_progress",
          priority: "critical",
          createdAt: "2026-12-03T16:00:00.000Z",
        },
        {
          id: "bc-t4",
          title: "Push to Troublez905/Branded-Creations-Dashboard and deploy on Vercel",
          status: "todo",
          priority: "high",
          createdAt: "2026-12-03T16:00:00.000Z",
        },
      ],
      improvements: [
        {
          id: "bc-i1",
          title: "Add Supabase or Vercel KV cloud sync",
          detail: "Persist dashboard edits across desktop and mobile devices when hosted on Vercel.",
          impact: "high",
          effort: "medium",
          status: "planned",
          createdAt: "2026-12-03T16:00:00.000Z",
        },
        {
          id: "bc-i2",
          title: "Add GitHub webhook activity badges",
          detail: "Highlight newly pushed branches and failed CI checks directly on project cards.",
          impact: "medium",
          effort: "low",
          status: "idea",
          createdAt: "2026-12-03T16:00:00.000Z",
        },
      ],
      recentAdditions: [
        {
          id: "bc-a1",
          title: "Initialized Branded Creations - Dashboard repository",
          type: "code",
          timestamp: "2026-12-03T16:05:00.000Z",
          note: "Linked to github.com/Troublez905/Branded-Creations-Dashboard",
        },
      ],
    },
    {
      id: "crown-capz-sab",
      name: "Crown Capz - Street Art Battlegrounds",
      tagline: "6-District x 5-Level (30-stage) Unity 3D street-art battleground featuring Living Graffiti Tools.",
      category: "Game Dev",
      status: "Active",
      accent: "#00E5FF",
      progressMode: "auto",
      manualProgress: 52,
      metrics: {
        artProgress: 78,
        codeProgress: 72,
        qaProgress: 50,
        deployReadiness: 40,
      },
      localFolder: "Unity-StreetArt Battlegrounds [Game]",
      githubRepo: "Troublez905/street-art-battlegrounds",
      owner: "Casper & Trouble",
      updatedAt: "2026-12-03T15:10:00.000Z",
      tasks: [
        {
          id: "cc-t1",
          title: "Establish 30-stage (6 Districts x 5 Levels + Solo Royale) game architecture",
          status: "done",
          priority: "high",
          createdAt: "2026-11-28T10:00:00.000Z",
          completedAt: "2026-12-01T14:00:00.000Z",
        },
        {
          id: "cc-t2",
          title: "Build 6 District Unity scenes + WorldMapHub + 11 CrownCapz3D C# scripts",
          status: "done",
          priority: "critical",
          createdAt: "2026-12-01T10:00:00.000Z",
          completedAt: "2026-12-03T14:00:00.000Z",
        },
        {
          id: "cc-t3",
          title: "Complete November Kit v1 (25 FBXs / 100 PBR maps) & DB_District_Production 20 kits",
          status: "done",
          priority: "high",
          createdAt: "2026-12-02T12:00:00.000Z",
          completedAt: "2026-12-03T15:00:00.000Z",
        },
        {
          id: "cc-t4",
          title: "Implement InkYard/CrownStreets prototypes, AC_Canbot/MarkerMan animators & Lore Bible",
          status: "done",
          priority: "high",
          createdAt: "2026-12-02T12:30:00.000Z",
          completedAt: "2026-12-03T15:10:00.000Z",
        },
        {
          id: "cc-t5",
          title: "Import November Kit v1 FBXs into Unity URP & run minimum-spec frame-time benchmark",
          status: "in_progress",
          priority: "medium",
          createdAt: "2026-12-04T13:00:00.000Z",
        },
      ],
      improvements: [
        {
          id: "cc-i1",
          title: "Tighten URP prop poly budgets & LOD groups",
          detail: "Keep street props under 2,500 tris and enforce URP/Lit shaders to prevent magenta materials and frame dips.",
          impact: "high",
          effort: "medium",
          status: "planned",
          createdAt: "2026-12-02T16:00:00.000Z",
        },
        {
          id: "cc-i2",
          title: "Add hit-stop, spray-burst particles & audio ducking on wall claim",
          detail: "Make every completed tag feel punchy and rewarding.",
          impact: "high",
          effort: "low",
          status: "applied",
          createdAt: "2026-12-02T16:10:00.000Z",
        },
      ],
      recentAdditions: [
        {
          id: "cc-a2",
          title: "Built 7 Unity scenes (WorldMapHub + Districts 01-06) & 11 CrownCapz3D scripts",
          type: "code",
          timestamp: "2026-12-03T15:10:00.000Z",
          note: "Includes Crown3DCombatant, CrownMuralWall, CrownGameFeelJuice, and Lore Bible",
        },
        {
          id: "cc-a1",
          title: "Delivered November Kit v1 (25 Blender/FBX + 100 PBR maps) & DB_District_Production",
          type: "asset",
          timestamp: "2026-12-02T16:11:00.000Z",
          note: "Plus InkYard/StreetRoyale prototypes and Block404 city .blend layouts",
        },
      ],
    },
    {
      id: "concrete-kingz-s01",
      name: "Concrete Kingz - S01 Genesis Set",
      tagline: "Season 1 Genesis character and collectible NFT collection.",
      category: "NFT & Art",
      status: "Active",
      accent: "#FF2A85",
      progressMode: "auto",
      manualProgress: 64,
      metrics: {
        artProgress: 74,
        codeProgress: 48,
        qaProgress: 52,
        deployReadiness: 40,
      },
      localFolder: "NFT Project- Concrete Kingz - s01 - Genesis Set",
      githubRepo: "Troublez905/Concrete-Caps-SAB",
      owner: "Casper",
      updatedAt: "2026-12-03T15:10:00.000Z",
      tasks: [
        {
          id: "ck-t1",
          title: "Organize S01 Genesis Set trait layers and character assets",
          status: "done",
          priority: "high",
          createdAt: "2026-11-28T09:00:00.000Z",
          completedAt: "2026-12-02T18:00:00.000Z",
        },
        {
          id: "ck-t2",
          title: "Refine latest Genesis character renders & silhouettes",
          status: "in_progress",
          priority: "critical",
          createdAt: "2026-12-03T10:00:00.000Z",
        },
        {
          id: "ck-t3",
          title: "Validate JSON metadata schema, rarity distribution & IPFS URIs",
          status: "todo",
          priority: "high",
          createdAt: "2026-12-03T11:00:00.000Z",
        },
      ],
      improvements: [
        {
          id: "ck-i1",
          title: "Automate trait collision & duplicate seed checks",
          detail: "Add a verification script that checks every exported PNG against its JSON metadata before upload.",
          impact: "high",
          effort: "low",
          status: "planned",
          createdAt: "2026-12-03T15:00:00.000Z",
        },
      ],
      recentAdditions: [
        {
          id: "ck-a1",
          title: "Latest S01 Genesis Set art updates saved locally",
          type: "asset",
          timestamp: "2026-12-03T15:10:00.000Z",
        },
      ],
    },
    {
      id: "street-pulse",
      liveUrl: "https://streetpulse-sooty.vercel.app/",
      vercelProject: "streetpulse",
      name: "Street Pulse & Wall Rank",
      tagline: "Urban street art discovery social platform with Wall Rank competitive leaderboard.",
      category: "Web Platform",
      status: "Live",
      accent: "#FFB800",
      progressMode: "auto",
      manualProgress: 92,
      metrics: {
        artProgress: 90,
        codeProgress: 94,
        qaProgress: 86,
        deployReadiness: 92,
      },
      localFolder: "Street Pulse - Urban Art Of The Streets",
      githubRepo: "Troublez905/Street-Pulse",
      owner: "Casper & Trouble",
      updatedAt: "2026-12-04T22:20:00.000Z",
      tasks: [
        {
          id: "sp-t1",
          title: "Build TypeScript social feed, Google OAuth, custom avatars & WallRanks beta",
          status: "done",
          priority: "high",
          createdAt: "2026-11-20T09:00:00.000Z",
          completedAt: "2026-12-02T14:00:00.000Z",
        },
        {
          id: "sp-t2",
          title: "Upgrade landing Top #1 Spotlights, 3-col Top 5 WallRanks & Leaflet OpenStreetMap",
          status: "done",
          priority: "critical",
          createdAt: "2026-12-02T14:00:00.000Z",
          completedAt: "2026-12-04T21:40:00.000Z",
        },
        {
          id: "sp-t3",
          title: "Disable Vercel protection & ship /media-kit, legal pages, ROI telemetry & 35 Hamilton outreach targets",
          status: "done",
          priority: "high",
          createdAt: "2026-12-04T21:30:00.000Z",
          completedAt: "2026-12-04T22:20:00.000Z",
        },
        {
          id: "sp-t4",
          title: "Connect custom domain & add RESEND_API_KEY in Vercel env for live sponsor email alerts",
          status: "todo",
          priority: "medium",
          createdAt: "2026-12-04T22:20:00.000Z",
        },
      ],
      improvements: [
        {
          id: "sp-i1",
          title: "Configure cloud R2/S3 bucket & custom domain (streetpulse.ca)",
          detail: "Support high-volume mural galleries and branded custom domain links for sponsor outreach.",
          impact: "high",
          effort: "low",
          status: "planned",
          createdAt: "2026-12-04T22:20:00.000Z",
        },
      ],
      recentAdditions: [
        {
          id: "sp-a2",
          title: "Public Launch Upgrade: Leaflet map, /media-kit, legal routes, ROI tracking & 35 Hamilton stores",
          type: "deploy",
          timestamp: "2026-12-04T22:20:00.000Z",
          note: "See docs/bc-streetpulse-update-02.MD and docs/local-business-outreach-list.MD",
        },
        {
          id: "sp-a1",
          title: "Upgraded Top #1 Spotlights, Top 5 WallRanks & Championship Podium",
          type: "code",
          timestamp: "2026-12-02T14:00:00.000Z",
        },
      ],
    },
    {
      id: "crown-capz-founders",
      name: "Crown Capz - Founders Set & Comics",
      tagline: "Founders NFT collection, Midnight Bomber Crew videos, and NFT Comic Books.",
      category: "Media & Brand",
      status: "In Polish",
      accent: "#A855F7",
      progressMode: "auto",
      manualProgress: 58,
      metrics: {
        artProgress: 70,
        codeProgress: 40,
        qaProgress: 55,
        deployReadiness: 45,
      },
      localFolder: "NFT Project - Crown Capz - Founders Set",
      owner: "Casper",
      updatedAt: "2026-11-28T04:49:00.000Z",
      tasks: [
        {
          id: "cf-t1",
          title: "Assemble Founders Set graphics, comic book pages & Midnight Bomber Crew video assets",
          status: "done",
          priority: "high",
          createdAt: "2026-11-25T10:00:00.000Z",
          completedAt: "2026-11-28T04:49:00.000Z",
        },
        {
          id: "cf-t2",
          title: "Lock canonical lore register across Founders Set & Comic Books",
          status: "in_progress",
          priority: "medium",
          createdAt: "2026-11-28T12:00:00.000Z",
        },
        {
          id: "cf-t3",
          title: "Package YouTube Shorts cuts from Midnight Bomber Crew footage",
          status: "todo",
          priority: "medium",
          createdAt: "2026-11-29T10:00:00.000Z",
        },
      ],
      improvements: [
        {
          id: "cf-i1",
          title: "Create unified launch press kit & teaser reel",
          detail: "Bundle Founders Set hero renders, comic panels, and 15-second vertical clips.",
          impact: "medium",
          effort: "medium",
          status: "idea",
          createdAt: "2026-11-28T05:00:00.000Z",
        },
      ],
      recentAdditions: [
        {
          id: "cf-a1",
          title: "Organized Founders Set, NFT Comic Books & Midnight Bomber Crew folders",
          type: "asset",
          timestamp: "2026-11-28T04:49:00.000Z",
        },
      ],
    },
    {
      id: "troubles-trading-post",
      liveUrl: "https://troubles-trading-post.vercel.app/",
      vercelProject: "troubles-trading-post",
      name: "Troubles Trading Post",
      tagline: "Up-to-date crypto trading information, setups, Pine Script signals & market intel.",
      category: "Crypto & Trading",
      status: "Active",
      accent: "#10B981",
      progressMode: "auto",
      manualProgress: 60,
      metrics: {
        artProgress: 65,
        codeProgress: 68,
        qaProgress: 50,
        deployReadiness: 60,
      },
      githubRepo: "Troublez905/TroublesTradingPost",
      owner: "Trouble",
      updatedAt: "2026-11-12T15:11:00.000Z",
      tasks: [
        {
          id: "tp-t1",
          title: "Launch core JavaScript crypto info hub on GitHub",
          status: "done",
          priority: "high",
          createdAt: "2026-11-01T10:00:00.000Z",
          completedAt: "2026-11-12T15:11:00.000Z",
        },
        {
          id: "tp-t2",
          title: "Integrate live crypto market news & Pine Script v6 strategy alerts",
          status: "todo",
          priority: "high",
          createdAt: "2026-11-20T10:00:00.000Z",
        },
      ],
      improvements: [
        {
          id: "tp-i1",
          title: "Add risk-calculator widget & watchlist alerts",
          detail: "Include position sizing and key support/resistance alert badges.",
          impact: "high",
          effort: "low",
          status: "idea",
          createdAt: "2026-11-20T12:00:00.000Z",
        },
      ],
      recentAdditions: [
        {
          id: "tp-a1",
          title: "Pushed latest trading info updates to TroublesTradingPost",
          type: "code",
          timestamp: "2026-11-12T15:11:00.000Z",
        },
      ],
    },
    {
      id: "dopeboyz-street-shooters",
      liveUrl: "https://0-dopeboyz-game.vercel.app/",
      vercelProject: "0-dopeboyz-game",
      name: "Dope Boyz — Street Shooters",
      tagline: "Graffiti territory game (Godot campaign + Unity 3D beta) & NFT Dashboard.",
      category: "Game Dev",
      status: "In Polish",
      accent: "#F97316",
      progressMode: "auto",
      manualProgress: 50,
      metrics: {
        artProgress: 55,
        codeProgress: 58,
        qaProgress: 42,
        deployReadiness: 40,
      },
      githubRepo: "Troublez905/0-dopeboyz-game",
      owner: "Casper & Trouble",
      updatedAt: "2026-11-26T05:55:00.000Z",
      tasks: [
        {
          id: "db-t1",
          title: "Build Godot top-down campaign & Unity 3D beta with local saves",
          status: "done",
          priority: "high",
          createdAt: "2026-10-20T10:00:00.000Z",
          completedAt: "2026-11-07T02:44:00.000Z",
        },
        {
          id: "db-t2",
          title: "Connect Dopeboyz NFT Dashboard metrics & holder views",
          status: "in_progress",
          priority: "medium",
          createdAt: "2026-11-26T05:55:00.000Z",
        },
      ],
      improvements: [
        {
          id: "db-i1",
          title: "Unify save-data schema & contract progression balance",
          detail: "Make mid-game police evasion heat curve smoother.",
          impact: "medium",
          effort: "medium",
          status: "idea",
          createdAt: "2026-11-26T06:00:00.000Z",
        },
      ],
      recentAdditions: [
        {
          id: "db-a1",
          title: "Updated dopeboyz-dashboard-nft repository",
          type: "code",
          timestamp: "2026-11-26T05:55:00.000Z",
        },
      ],
    },
    {
      id: "pocket-drift",
      liveUrl: "https://pocket-drift-branded-creations.vercel.app/",
      vercelProject: "pocket-drift-branded-creations",
      name: "Pocket Drift",
      tagline: "Fast-paced RC drift racing game built in C# / Unity.",
      category: "Game Dev",
      status: "Planning",
      accent: "#38BDF8",
      progressMode: "auto",
      manualProgress: 34,
      metrics: {
        artProgress: 35,
        codeProgress: 40,
        qaProgress: 25,
        deployReadiness: 20,
      },
      githubRepo: "Troublez905/pocket-drift",
      owner: "Casper & Trouble",
      updatedAt: "2026-11-07T04:27:00.000Z",
      tasks: [
        {
          id: "pd-t1",
          title: "Prototype RC drift physics & base C# controller",
          status: "done",
          priority: "high",
          createdAt: "2026-11-01T10:00:00.000Z",
          completedAt: "2026-11-07T04:27:00.000Z",
        },
        {
          id: "pd-t2",
          title: "Build first backyard/garage miniature track & lap timer",
          status: "todo",
          priority: "medium",
          createdAt: "2026-11-08T10:00:00.000Z",
        },
      ],
      improvements: [
        {
          id: "pd-i1",
          title: "Add tire smoke trails & drift-angle score multiplier",
          detail: "Immediate arcade feedback loop for short play sessions.",
          impact: "high",
          effort: "low",
          status: "idea",
          createdAt: "2026-11-08T10:00:00.000Z",
        },
      ],
      recentAdditions: [
        {
          id: "pd-a1",
          title: "Synced pocket-drift C# source to GitHub",
          type: "code",
          timestamp: "2026-11-07T04:27:00.000Z",
        },
      ],
    },
  ],
};


// Add new default links to existing saved projects without replacing user edits.
export function withSeedProjectLinks(state: DashboardState): DashboardState {
  return {
    ...state,
    projects: state.projects.map((project) => {
      const seeded = INITIAL_DASHBOARD_STATE.projects.find((item) => item.id === project.id);
      const isStaleBrandedDashboard =
        project.vercelProject === "branded-creations-dashboard" &&
        project.id === "branded-dashboard";
      const isStaleStreetPulse =
        project.id === "street-pulse" &&
        (project.vercelProject === "streetpulse-branded-creations" ||
          project.liveUrl === "https://streetpulse-branded-creations.vercel.app/");

      return {
        ...project,
        liveUrl: isStaleStreetPulse
          ? seeded?.liveUrl
          : project.liveUrl ?? seeded?.liveUrl,
        vercelProject:
          isStaleBrandedDashboard || isStaleStreetPulse
            ? seeded?.vercelProject
            : project.vercelProject ?? seeded?.vercelProject,
      };
    }),
  };
}
