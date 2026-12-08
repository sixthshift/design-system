import { DataTable, type DataTableColumn } from "@sixthshift/design-system/data-table";
import { Check, Minus } from "lucide-react";

/** Sample plans and features shared by the pricing patterns. */

export type Plan = { id: string; name: string; summary: string; monthly: number | null; features: string[]; popular?: boolean; current?: boolean };

export const PLANS: Plan[] = [
  { id: "free", name: "Hobby", summary: "For personal projects.", monthly: 0, features: ["1 project", "Preview deploys", "Community support"], current: true },
  {
    id: "team",
    name: "Team",
    summary: "For teams shipping together.",
    monthly: 20,
    features: ["Unlimited projects", "Preview deploys", "Roles and approvals", "Email support"],
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    summary: "For security and scale.",
    monthly: null,
    features: ["Everything in Team", "Single sign-on", "Audit log", "A named contact"],
  },
];

/** Yearly is two months free: the price per month, billed once a year. */
export const priceOf = (plan: Plan, yearly: boolean) => (plan.monthly === null ? null : yearly ? Math.round((plan.monthly * 10) / 12) : plan.monthly);

export type Row = { feature: string; hobby: boolean | string; team: boolean | string; enterprise: boolean | string };
export const COMPARISON: Row[] = [
  { feature: "Projects", hobby: "1", team: "Unlimited", enterprise: "Unlimited" },
  { feature: "Preview deploys", hobby: true, team: true, enterprise: true },
  { feature: "Roles and approvals", hobby: false, team: true, enterprise: true },
  { feature: "Single sign-on", hobby: false, team: false, enterprise: true },
  { feature: "Audit log", hobby: false, team: false, enterprise: true },
];

/** A tick, a dash or a value, with words for screen readers. */
export function Mark({ value }: { value: boolean | string }) {
  if (typeof value === "string") return <span>{value}</span>;
  // Inline, so the cell's text alignment centres it: an SVG is a block by default.
  return value ? (
    <Check aria-label="Included" className="inline size-4 text-fg-success" />
  ) : (
    <Minus aria-label="Not included" className="inline size-4 text-fg-subtle" />
  );
}

export const comparisonColumns: DataTableColumn<Row>[] = [
  { id: "feature", header: "Feature", cell: (row) => row.feature },
  ...(["hobby", "team", "enterprise"] as const).map((id) => ({
    id,
    header: PLANS.find((plan) => plan.id === (id === "hobby" ? "free" : id))?.name ?? id,
    cell: (row: Row) => <Mark value={row[id]} />,
    align: "center" as const,
  })),
];

/** The comparison as a table, for any pattern that shows it. */
export function ComparisonTable() {
  return <DataTable columns={comparisonColumns} rows={COMPARISON} getRowId={(row) => row.feature} caption="What each plan includes" />;
}
