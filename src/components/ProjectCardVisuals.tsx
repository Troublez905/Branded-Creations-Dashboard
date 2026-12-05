import type { StudioProject } from "@/lib/types";

const ART: Record<string, string> = {
  "crown-capz-sab": "crown-capz",
  "concrete-kingz-s01": "concrete-kingz",
  "street-pulse": "street-pulse",
  "troubles-trading-post": "trading-post",
  "dopeboyz-street-shooters": "dopeboyz",
  "pocket-drift": "pocket-drift",
};

export function cardArt(id: string) {
  const art = Object.prototype.hasOwnProperty.call(ART, id) ? ART[id] : "";
  return art ? {
    backgroundImage: 'linear-gradient(90deg, rgba(8,9,13,.97), rgba(8,9,13,.79)), url("/graphics/card-' + art + '.png")',
    backgroundSize: "cover",
    backgroundPosition: "center",
  } : undefined;
}

export function LiveSiteLink({ project }: { project: StudioProject }) {
  if (!project.liveUrl) return null;
  let url: URL;
  try { url = new URL(project.liveUrl); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  const detail = ["streetpulse-branded-creations.vercel.app", "pocket-drift-branded-creations.vercel.app"].includes(url.hostname)
    ? " · Sign-in required at last check" : url.hostname === "troubles-trading-post.vercel.app"
    ? " · Service error at last check" : "";
  return <a href={url.href} target="_blank" rel="noopener noreferrer"
    className="mt-1 inline-flex rounded-md px-2 py-1 text-xs text-[#00E5FF] hover:underline">{detail ? "Open site" + detail : "Open Live Site"} ↗</a>;
}
