export type StudioUpdateChannel = "street-pulse" | "battlegrounds";

export interface StudioUpdateEntry {
  id: string;
  channel: StudioUpdateChannel;
  projectLabel: string;
  title: string;
  versionOrTag: string;
  date: string;
  summary: string;
  highlights: string[];
  linkUrl?: string;
  docRef?: string;
}

export const STUDIO_NEWS_UPDATES: StudioUpdateEntry[] = [
  {
    id: "sp-update-02-launch",
    channel: "street-pulse",
    projectLabel: "Street Pulse Updates",
    title: "Public Launch Readiness: Zero-Billing Map, Media Kit, Legal Pages & ROI Tracking",
    versionOrTag: "Update 02 (v3.10+)",
    date: "2026-12-04",
    summary:
      "Removed Vercel login protection for public sponsor outreach, replaced Google Maps billing dependency with dark-mode Leaflet + OpenStreetMap, launched /media-kit and legal/safety routes, wired Sponsor ROI view/click telemetry, and added 35 Hamilton outreach targets.",
    highlights: [
      "Disabled Vercel Deployment Protection (ssoProtection: null) so all routes open publicly with zero login wall.",
      "Swapped Google Maps JS API to Leaflet + CARTO Dark / OpenStreetMap / Esri Satellite with Google Maps directions links.",
      "Added printable /media-kit pitch deck with visual placement mockups & First 10 Founding Hamilton Partner discount (30 days free / 50% off Month 1 / prize trade).",
      "Added /community-guidelines, /terms, /privacy, @vercel/analytics, 1200x630 OG preview card, and Sponsor viewCount/clickCount tracking + Resend inquiry alerts.",
      "Documented 35 verified Hamilton local businesses in docs/local-business-outreach-list.MD.",
    ],
    linkUrl: "https://streetpulse-sooty.vercel.app/",
    docRef: "docs/bc-streetpulse-update-02.MD",
  },
  {
    id: "sp-update-01-wallranks",
    channel: "street-pulse",
    projectLabel: "Street Pulse Updates",
    title: "Landing Hierarchy Overhaul: Top #1 Creator Spotlights & Top 5 WallRanks",
    versionOrTag: "v3.10",
    date: "2026-12-02",
    summary:
      "Rebuilt the front page so Top #1 Artist & Photographer bio spotlights with their associated drops sit directly beneath the hero, followed by 3-column Top 5 WallRanks boards and Sponsor Prize Slots.",
    highlights: [
      "Added Top #1 Artist and Top #1 Photographer Bio Spotlights with StreetAvatar crowns, bios, and top 3 drop thumbnails.",
      "Added side-by-side Top 5 WallRanks columns (Artists, Photographers, Reviewers) with Weekly / Monthly / Yearly switcher.",
      "Upgraded /leaderboard with a styled Top 3 Championship Podium Stage and ranked progress bars.",
      "Styled sticky navigation directly under header banner graphics with neon gradient seam.",
    ],
    linkUrl: "https://streetpulse-sooty.vercel.app/leaderboard",
    docRef: "docs/bc-streetpulse-update-02.MD",
  },
  {
    id: "sab-update-unity-campaign",
    channel: "battlegrounds",
    projectLabel: "Street Art Battlegrounds Updates",
    title: "6-District Unity 3D Campaign, World Map Hub & 11 Core C# Gameplay Systems",
    versionOrTag: "Unity 6000.3.0f1 / URP",
    date: "2026-12-03",
    summary:
      "Built the multi-district Unity 3D scene structure (`CrownCapz_WorldMapHub` plus Districts 01-06) paired with modular CrownCapz3D C# controllers, combatant visuals, third-person camera, mural claiming, game-feel juice, and radio/boss dialogue catalog.",
    highlights: [
      "7 Unity scenes: CrownCapz_WorldMapHub.unity + District01_GraffitiAlley through District06_UpscaleDistrict.",
      "11 CrownCapz3D scripts: CrownCapzWorldCatalog.cs, CrownDistrictStageController.cs, CrownWorldMapHubController.cs, Crown3DCombatant.cs, Crown3DCharacterVisualFactory.cs, Crown3DThirdPersonCamera.cs, CrownMuralWall.cs, CrownGameFeelJuice.cs, CrownGameSettings.cs, CrownInput.cs, CrownLoreAndDialogueData.cs.",
      "CrownCapz_DistrictMaps pack: Map01_GraffitiAlley, Map02_TheHood, Map03_IndustrialRail environments + CC002_PaintPhantom, CC004_CapCrusher, CC008_DripDame, MegaSprayCan & Hub Pedestal FBXs.",
      "CrownCapz_Dec3_Pack: CHR_GraffitiGhost.fbx, AC_Canbot & AC_MarkerMan Animator Controllers, URP materials, and Map_LowPolyCity_Vol1.",
    ],
  },
  {
    id: "sab-update-november-db-kits",
    channel: "battlegrounds",
    projectLabel: "Street Art Battlegrounds Updates",
    title: "Blender 5.0 November Kit v1, DB District Production Kit & InkYard Prototypes",
    versionOrTag: "3D Pipeline & World Kits",
    date: "2026-12-02",
    summary:
      "Completed 25 validated Blender-to-Unity FBX deliverables (20 environment kits + 5 rigged 60-bone NPCs), 20 modular DB_District_Production kits with collision FBXs & graffiti decals, InkYard/StreetRoyale prototypes, Block 404 city maps, and the Canon Lore Bible.",
    highlights: [
      "November Kit v1: 25 .blend sources, 25 Unity FBXs (LOD0/LOD1/LOD2 + UV0/UV1), 100 PBR PNG texture maps, 25 previews & Blender reimport validation.",
      "DB_District_Production: 20 modular city kits with collision FBXs (roads, crossroads, alley, sidewalks, buildings, warehouse, barriers) + 12 clean & distressed graffiti decal textures.",
      "InkYard & CrownStreets Prototypes: InkYard.unity, CrownStreetsExploration.unity, StreetRoyale.unity, 6 spatial WAV ambience loops, LiveInk.mat & Editor smoke checks.",
      "Block 404 City & Canon Docs: Block404-City / ElevenDistricts / CrownStreetsProduction .blend files, Python city builders, CrownCapz_Lore_And_Dialogue_Bible.md, and Concrete Kingz S01 / Founders turnaround sheets.",
    ],
  },
];
