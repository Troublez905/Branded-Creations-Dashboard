export type ProjectCategory =
  | "Game Dev"
  | "NFT & Art"
  | "Web Platform"
  | "Crypto & Trading"
  | "Media & Brand"
  | "AI & Tools";

export type ProjectStatus =
  | "Active"
  | "In Polish"
  | "Planning"
  | "Paused"
  | "Live";

export type TaskStatus = "todo" | "in_progress" | "done" | "blocked";
export type Priority = "critical" | "high" | "medium" | "low";

export interface ProjectTask {
  id: string;
  title: string;
  status: TaskStatus;
  priority: Priority;
  category?: string;
  createdAt: string;
  completedAt?: string;
}

export interface ProjectImprovement {
  id: string;
  title: string;
  detail: string;
  impact: "high" | "medium" | "low";
  effort: "low" | "medium" | "high";
  status: "idea" | "planned" | "applied";
  createdAt: string;
}

export interface RecentAddition {
  id: string;
  title: string;
  type: "asset" | "code" | "doc" | "deploy" | "milestone";
  timestamp: string;
  note?: string;
}

export interface ProjectMetrics {
  artProgress: number;
  codeProgress: number;
  qaProgress: number;
  deployReadiness: number;
}

export interface StudioProject {
  id: string;
  name: string;
  tagline: string;
  category: ProjectCategory;
  status: ProjectStatus;
  accent: string;
  coverImage?: string;
  progressMode: "auto" | "manual";
  manualProgress: number;
  metrics: ProjectMetrics;
  localFolder?: string;
  githubRepo?: string;
  vercelProject?: string;
  liveUrl?: string;
  owner: "Casper" | "Trouble" | "Casper & Trouble";
  updatedAt: string;
  tasks: ProjectTask[];
  improvements: ProjectImprovement[];
  recentAdditions: RecentAddition[];
}

export type PromptKind =
  | "Feature Prompt"
  | "Bug Fix"
  | "Visual / 3D Change"
  | "Lore & Script"
  | "Refactor / Optimize"
  | "Ghost Agent Task";

export type PromptStatus = "draft" | "queued" | "sent" | "completed";

export interface StudioPrompt {
  id: string;
  title: string;
  projectId: string; // "studio-wide" or project.id
  kind: PromptKind;
  priority: Priority;
  status: PromptStatus;
  body: string;
  targetFiles?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsTopic {
  id: string;
  label: string;
  query: string;
  category: "Tech" | "Crypto" | "AI" | "Game Dev" | "Custom";
  enabled: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  url: string;
  source: string;
  category: string;
  publishedAt: string;
  summary?: string;
  topicId?: string;
}

export interface DashboardSettings {
  githubUsername: string;
  dashboardRepo: string;
  vercelTeamSlug: string;
  vercelTeamId: string;
  focusPriorities: string[];
}

export interface DashboardState {
  version: number;
  lastSavedAt: string;
  projects: StudioProject[];
  prompts: StudioPrompt[];
  newsTopics: NewsTopic[];
  settings: DashboardSettings;
}

export interface LocalFileEntry {
  projectFolder: string;
  relativePath: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
  modifiedAt: string;
}

export interface GitHubRepoSummary {
  id: number;
  name: string;
  fullName: string;
  description: string;
  url: string;
  language: string | null;
  isPrivate: boolean;
  stars: number;
  openIssues: number;
  defaultBranch: string;
  updatedAt: string;
  pushedAt: string;
}

export interface GitHubCommitSummary {
  sha: string;
  repo: string;
  message: string;
  author: string;
  date: string;
  url: string;
}

export interface VercelDeploymentSummary {
  uid: string;
  name: string;
  url: string;
  state: string;
  target: string;
  createdAt: string;
  commitMessage?: string;
  branch?: string;
}

export interface VercelProjectSummary {
  id: string;
  name: string;
  framework: string | null;
  updatedAt: string;
  repo?: string;
  latestUrl?: string;
  latestState?: string;
}
