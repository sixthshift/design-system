import { Badge } from "@sixthshift/design-system/badge";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { Sparkline } from "@sixthshift/design-system/sparkline";

/**
 * One number that matters, with how it's moving: the label, the value, the
 * change against the last period, and a small trend line. The change is
 * coloured by whether it's good, not by its sign (fewer errors is green).
 */
export function StatTile({ label, value, change, good, trend }: { label: string; value: string; change: string; good: boolean; trend: number[] }) {
  return (
    <Card>
      <div className="flex flex-col gap-2">
        <Muted>{label}</Muted>
        <div className="flex items-end justify-between gap-3">
          <span className="font-semibold text-2xl tabular-nums">{value}</span>
          <Sparkline data={trend} intent={good ? "success" : "danger"} width={80} height={28} />
        </div>
        <Badge intent={good ? "success" : "danger"} variant="soft" className="self-start">
          {change} vs last week
        </Badge>
      </div>
    </Card>
  );
}
