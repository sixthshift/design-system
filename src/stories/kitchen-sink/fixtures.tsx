/** Shared sample data for the kitchen-sink screens. Fictional: any resemblance is the fixtures' fault. */
import { Avatar } from "@sixthshift/design-system/avatar";
import { Badge } from "@sixthshift/design-system/badge";
import type { ButtonIntentName, ButtonVariantName } from "@sixthshift/design-system/button";
import type { DataTableColumn } from "@sixthshift/design-system/data-table";
import type { ImageGalleryImage } from "@sixthshift/design-system/image-gallery";
import { Mono } from "@sixthshift/design-system/mono";

export const environmentOptions = [
  { value: "production", label: "Production" },
  { value: "staging", label: "Staging" },
  { value: "preview", label: "Preview" },
];

export const notifyOptions = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push" },
];

export const planOptions = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
];

export const viewOptions = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export const deployments = [
  { service: "api · main", when: "2m ago", status: "Live", intent: "success" as const },
  { service: "web · main", when: "1h ago", status: "Queued", intent: "warning" as const },
  { service: "docs · main", when: "3h ago", status: "Failed", intent: "danger" as const },
];

// Typed against the closed names: Button's own prop type is deliberately open
// (consumers add variants in CSS), so a name it doesn't ship would otherwise
// render unstyled without complaint — as "soft" once did here.
export type Member = { id: string; name: string; email: string; role: "Owner" | "Admin" | "Member"; status: "active" | "invited" | "suspended"; seats: number };

export const members: Member[] = [
  { id: "1", name: "Mei Tanaka", email: "mei@example.com", role: "Owner", status: "active", seats: 3 },
  { id: "2", name: "Arlo Whitfield", email: "arlo@example.com", role: "Admin", status: "active", seats: 2 },
  { id: "3", name: "Zoë Okafor", email: "zoe@example.com", role: "Member", status: "invited", seats: 1 },
  { id: "4", name: "Priya Raman", email: "priya@example.com", role: "Member", status: "suspended", seats: 1 },
];

export const MEMBER_STATUS = { active: "success", invited: "warning", suspended: "danger" } as const;

export const memberColumns: DataTableColumn<Member>[] = [
  {
    id: "name",
    header: "Name",
    cell: (m) => (
      <span className="inline-flex items-center gap-2 font-medium">
        <Avatar name={m.name} size="sm" aria-hidden />
        {m.name}
      </span>
    ),
    sortValue: (m) => m.name,
  },
  { id: "email", header: "Email", cell: (m) => <Mono>{m.email}</Mono> },
  { id: "role", header: "Role", cell: (m) => m.role, sortValue: (m) => m.role },
  {
    id: "status",
    header: "Status",
    cell: (m) => (
      <Badge variant="soft" intent={MEMBER_STATUS[m.status]} className="capitalize">
        {m.status}
      </Badge>
    ),
    sortValue: (m) => m.status,
  },
  { id: "seats", header: "Seats", cell: (m) => m.seats, sortValue: (m) => m.seats, align: "end", className: "tabular-nums" },
];

export const onboardingSteps = [
  { label: "Account", description: "Email and password" },
  { label: "Workspace", description: "Name and members" },
  { label: "Billing", description: "Plan and payment" },
  { label: "Done", description: "Start building" },
];

export const themeOptions = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export const dayOptions = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => ({ value: d.toLowerCase(), label: d }));

/** Gradient placeholders, so the gallery needs no network and follows no theme. */
export const photo = (label: string, from: string, to: string): ImageGalleryImage => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><text x="400" y="240" font-family="sans-serif" font-size="56" text-anchor="middle" fill="#ffffff">${label}</text></svg>`;
  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt: `${label}, a placeholder photo` };
};

export const gallery = [photo("Studio", "#4b6cb7", "#182848"), photo("Garden", "#56ab2f", "#a8e063"), photo("Harbour", "#ee9ca7", "#ffdde1")];

export const releaseNotes = `### What's new in 2.4

Deploys now **roll back automatically** when a health check fails, and the
dashboard shows *why*. Read the [migration guide](https://example.com) first.

- Faster cold starts on the \`api\` service
- Preview links for every pull request
- Audit log export to CSV`;

export const BUTTON_VARIANTS = ["solid", "outline", "ghost"] as const satisfies readonly ButtonVariantName[];
export const BUTTON_INTENTS = ["brand", "neutral", "success", "warning", "danger"] as const satisfies readonly ButtonIntentName[];
