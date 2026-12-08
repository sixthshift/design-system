/** Sample data for the list and detail patterns. Deterministic, so screenshots and tests stay stable. */

export type ProjectStatus = "live" | "building" | "failed" | "paused";

export type Project = {
  id: string;
  name: string;
  status: ProjectStatus;
  owner: string;
  region: string;
  /** Minutes since the last deploy, for sorting; `updatedLabel` is what's shown. */
  updatedMinutes: number;
  updatedLabel: string;
};

export const STATUS_INTENT: Record<ProjectStatus, "success" | "brand" | "danger" | "neutral"> = {
  live: "success",
  building: "brand",
  failed: "danger",
  paused: "neutral",
};

const NAMES = [
  "acme-website",
  "billing-api",
  "docs",
  "status-page",
  "image-resizer",
  "auth-service",
  "marketing",
  "mobile-backend",
  "search-indexer",
  "webhooks",
];
const OWNERS = ["Mei Tanaka", "Jordan Lee", "Ana López", "Sam Okafor", "Priya Nair"];
const REGIONS = ["Sydney", "Frankfurt", "Virginia", "Tokyo"];
const STATUSES: ProjectStatus[] = ["live", "live", "live", "building", "failed", "paused"];

const label = (minutes: number) =>
  minutes < 60 ? `${minutes} min ago` : minutes < 60 * 24 ? `${Math.round(minutes / 60)} h ago` : `${Math.round(minutes / (60 * 24))} days ago`;

export const PROJECTS: Project[] = Array.from({ length: 48 }, (_, i) => {
  const base = NAMES[i % NAMES.length] as string;
  const updatedMinutes = 7 + ((i * 97) % 4000);
  return {
    id: `p${i + 1}`,
    name: i < NAMES.length ? base : `${base}-${Math.floor(i / NAMES.length) + 1}`,
    status: STATUSES[(i * 5) % STATUSES.length] as ProjectStatus,
    owner: OWNERS[(i * 3) % OWNERS.length] as string,
    region: REGIONS[i % REGIONS.length] as string,
    updatedMinutes,
    updatedLabel: label(updatedMinutes),
  };
});

export type Deployment = { id: string; branch: string; commit: string; status: ProjectStatus; when: string; by: string };

export const DEPLOYMENTS: Deployment[] = [
  { id: "d1", branch: "main", commit: "9f3c2a1 Tighten the pricing grid", status: "live", when: "12 min ago", by: "Mei Tanaka" },
  { id: "d2", branch: "fix/checkout", commit: "41be0d7 Round totals once", status: "failed", when: "1 h ago", by: "Jordan Lee" },
  { id: "d3", branch: "main", commit: "c08a9e2 Add the status page link", status: "live", when: "yesterday", by: "Ana López" },
  { id: "d4", branch: "feat/search", commit: "7d21f30 Index docs on deploy", status: "building", when: "2 days ago", by: "Sam Okafor" },
];

export const ACTIVITY = [
  { who: "Mei Tanaka", what: "deployed main to production", when: "12 min ago" },
  { who: "Jordan Lee", what: "opened a preview for fix/checkout", when: "1 h ago" },
  { who: "Ana López", what: "added the domain acme.example", when: "yesterday" },
  { who: "Priya Nair", what: "changed the build command", when: "3 days ago" },
];
