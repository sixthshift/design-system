import { readPalette, readTokens } from "../../../theme/read-tokens";
import { inkOn, lightness } from "./lightness";

/**
 * The raw scales, one row per family, every stop in the same column.
 *
 * The column alignment is the point rather than a layout convenience: the
 * palette's central claim is that a stop means the same thing in every hue, and
 * that claim is only checkable when `red-300` sits directly above
 * `green-300`. The previous layout wrapped each family independently, which
 * made the one defect worth seeing — families disagreeing about a stop — the
 * one thing it could not show.
 *
 * Values come from `readPalette()`, so a stop deleted from `tokens.css` leaves a
 * gap here rather than a stale swatch. Story-only.
 */

export const STOPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"] as const;

/** Families in role order — what each is wired to, not what hue it happens to be. */
/** Linen's families, in its own order. Other themes name theirs differently; see `readFamilies`. */
export const FAMILIES = [
  { scale: "sand", role: "Neutral — every surface, border and text" },
  { scale: "blue", role: "Brand, focus ring" },
  { scale: "green", role: "Success" },
  { scale: "amber", role: "Warning" },
  { scale: "red", role: "Danger" },
] as const;

/** What a semantic token's name says it is for, by the first match. */
const ROLES: [RegExp, string][] = [
  [/^(bg|fg|border)-(normal|subtle|strong)\b/, "Neutral"],
  [/brand/, "Brand"],
  [/success/, "Success"],
  [/warning/, "Warning"],
  [/danger/, "Danger"],
  [/^focus-ring/, "Focus ring"],
];

/**
 * The active theme's families, in declaration order, each with the roles its
 * semantic tokens give it. Read rather than listed, because every theme names
 * its families its own way (Linen's `sand`, Bramble's `slate`, Primer's single
 * `green` doing brand and success at once).
 */
export function readFamilies(): { scale: string; role: string }[] {
  const tokens = { ...readTokens("light"), ...readTokens("dark") };
  return Object.keys(readPalette()).map((scale) => {
    const roles = new Set<string>();
    for (const [name, value] of Object.entries(tokens)) {
      // Text on a fill (`fg-on-success`) is usually the neutral's light end,
      // which says nothing about what the neutral is for.
      if (name.startsWith("fg-on-") || !value.includes(`--color-${scale}-`)) continue;
      const role = ROLES.find(([pattern]) => pattern.test(name))?.[1];
      if (role) roles.add(role);
    }
    return { scale, role: [...roles].join(", ") || "Not referenced by any semantic token" };
  });
}

function Row({ scale, role }: { scale: string; role: string }) {
  const steps = readPalette()[scale] ?? {};

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <h3 className="font-mono font-semibold text-fg-normal text-sm">{scale}</h3>
        <span className="text-fg-subtle text-xs">{role}</span>
      </div>
      <div className="grid grid-cols-11 gap-1">
        {STOPS.map((stop) => {
          const hex = steps[stop];
          if (!hex) return <div key={stop} className="rounded-md border border-border-normal border-dashed" />;
          return (
            <div
              key={stop}
              className="flex aspect-[5/6] flex-col justify-between rounded-md p-1.5 ring-1 ring-black/10 ring-inset"
              style={{ backgroundColor: hex, color: inkOn(hex) }}
              title={`--color-${scale}-${stop}: ${hex}`}
            >
              <span className="font-mono font-semibold text-[10px] leading-none">{stop}</span>
              <span className="flex flex-col gap-0.5 font-mono text-[10px] leading-none">
                <span>{hex.replace("#", "")}</span>
                <span>L {lightness(hex).toFixed(2)}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PaletteScales({ scale }: { scale?: string }) {
  const families = readFamilies();
  const shown = scale ? families.filter((family) => family.scale === scale) : families;

  return (
    <div className="sb-unstyled flex flex-col gap-5">
      {shown.map((family) => (
        <Row key={family.scale} {...family} />
      ))}
    </div>
  );
}
