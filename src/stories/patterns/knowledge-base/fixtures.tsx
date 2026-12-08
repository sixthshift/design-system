/** Sample wiki for the knowledge base patterns. Deterministic, so screenshots and tests stay stable. */
import { BookOpen, Code2, Compass, LifeBuoy } from "lucide-react";
import type { ReactNode } from "react";

/** A top-level area of the knowledge base, owned by one team. */
export type Space = { id: string; name: string; description: string; icon: ReactNode };

export type Page = {
  id: string;
  title: string;
  space: string;
  /** The page this one sits under; none for a page at the top of its space. */
  parent?: string;
  /** One sentence, shown wherever the page is listed. */
  summary: string;
  editedBy: string;
  edited: string;
  /** Days since the last edit, for sorting and for spotting stale pages; `edited` is what's shown. */
  editedDays: number;
};

/** A page nobody has edited for this long gets flagged for review. */
export const STALE_AFTER_DAYS = 60;

export const SPACES: Space[] = [
  { id: "handbook", name: "Handbook", description: "How we work: values, time off, equipment and expenses.", icon: <BookOpen /> },
  { id: "engineering", name: "Engineering", description: "Architecture, runbooks, on-call and how we ship.", icon: <Code2 /> },
  { id: "product", name: "Product", description: "Roadmap, specs, research notes and decisions.", icon: <Compass /> },
  { id: "support", name: "Support", description: "Answers to what customers ask, and when to escalate.", icon: <LifeBuoy /> },
];

export const PAGES: Page[] = [
  {
    id: "welcome",
    title: "Welcome to Acme",
    space: "handbook",
    summary: "Start here: who we are and where everything lives.",
    editedBy: "Mei Tanaka",
    edited: "2 weeks ago",
    editedDays: 14,
  },
  {
    id: "time-off",
    title: "Time off",
    space: "handbook",
    summary: "How much you get, how to book it, and who to tell.",
    editedBy: "Priya Nair",
    edited: "1 month ago",
    editedDays: 30,
  },
  {
    id: "expenses",
    title: "Expenses",
    space: "handbook",
    summary: "What we pay for and how to claim it back.",
    editedBy: "Priya Nair",
    edited: "3 weeks ago",
    editedDays: 21,
  },
  {
    id: "architecture",
    title: "Architecture overview",
    space: "engineering",
    summary: "The services, what each one owns, and how requests flow between them.",
    editedBy: "Jordan Lee",
    edited: "5 days ago",
    editedDays: 5,
  },
  {
    id: "deploys",
    title: "How we deploy",
    space: "engineering",
    summary: "From merged pull request to production, and how to stop a deploy.",
    editedBy: "Ana López",
    edited: "Yesterday",
    editedDays: 1,
  },
  {
    id: "rollback",
    title: "Roll back a deploy",
    space: "engineering",
    parent: "deploys",
    summary: "Put the previous deploy back live without rebuilding.",
    editedBy: "Ana López",
    edited: "Yesterday",
    editedDays: 1,
  },
  {
    id: "feature-flags",
    title: "Feature flags",
    space: "engineering",
    parent: "deploys",
    summary: "Ship code dark and turn it on for some customers first.",
    editedBy: "Sam Okafor",
    edited: "2 weeks ago",
    editedDays: 14,
  },
  {
    id: "on-call",
    title: "On-call",
    space: "engineering",
    summary: "The rota, what a page means, and what to do in the first ten minutes.",
    editedBy: "Jordan Lee",
    edited: "1 week ago",
    editedDays: 7,
  },
  {
    id: "incident",
    title: "Run an incident",
    space: "engineering",
    parent: "on-call",
    summary: "Who leads, where to talk, and how to write the review.",
    editedBy: "Jordan Lee",
    edited: "1 week ago",
    editedDays: 7,
  },
  {
    id: "runbook-db",
    title: "Runbook: database failover",
    space: "engineering",
    parent: "on-call",
    summary: "Move writes to the replica when the primary stops answering.",
    editedBy: "Sam Okafor",
    edited: "3 months ago",
    editedDays: 90,
  },
  {
    id: "roadmap",
    title: "Roadmap",
    space: "product",
    summary: "What we're building this quarter and next, and why.",
    editedBy: "Mei Tanaka",
    edited: "3 days ago",
    editedDays: 3,
  },
  {
    id: "decisions",
    title: "Decision log",
    space: "product",
    summary: "Every product decision worth remembering, with the reasons.",
    editedBy: "Mei Tanaka",
    edited: "1 week ago",
    editedDays: 7,
  },
  {
    id: "escalation",
    title: "When to escalate",
    space: "support",
    summary: "Which customer problems go to engineering, and how fast.",
    editedBy: "Priya Nair",
    edited: "4 days ago",
    editedDays: 4,
  },
  {
    id: "refunds",
    title: "Refunds",
    space: "support",
    summary: "When we refund, how much, and who approves it.",
    editedBy: "Priya Nair",
    edited: "2 months ago",
    editedDays: 60,
  },
];

/** Most recently edited first, for the home page. */
export const RECENT = ["deploys", "rollback", "roadmap", "escalation", "architecture"];

/** A page by id. Throws on a typo, so a sample that names a missing page fails loudly instead of rendering nothing. */
export const page = (id: string) => {
  const found = PAGES.find((p) => p.id === id);
  if (!found) throw new Error(`No page "${id}" in the sample wiki`);
  return found;
};
/** A space by id. Throws on a typo, like `page`. */
export const space = (id: string) => {
  const found = SPACES.find((s) => s.id === id);
  if (!found) throw new Error(`No space "${id}" in the sample wiki`);
  return found;
};
export const spaceOf = (p: Page) => {
  const found = SPACES.find((s) => s.id === p.space);
  if (!found) throw new Error(`No space "${p.space}" in the sample wiki`);
  return found;
};
export const pagesIn = (space: string) => PAGES.filter((p) => p.space === space);
export const childrenOf = (id: string) => PAGES.filter((p) => p.parent === id);
