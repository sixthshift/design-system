/**
 * Assert every text-on-surface token pairing clears WCAG AA (4.5:1).
 *
 * The story a11y suite catches only what a story happens to render: axe never
 * sees a `:hover` fill, and until both themes were run it never saw the dark
 * palette at all. That left contrast regressions to be found by eye — and the
 * dark block shipped six of them. The token file is where the pairings are
 * decided, so it is where they can be checked exhaustively and in milliseconds.
 *
 * Two pairing rules, taken from docs/guide/reference/tokens.md:
 *
 *   - a fill `bg-X` is read through its `fg-on-X` partner (same state suffix);
 *   - a plain `fg-*` is read on the three neutral surfaces: `bg-normal` (the
 *     page), `bg-subtle` and `bg-surface` (what containers sit on).
 *
 * `-disabled` pairs are skipped: WCAG 1.4.3 exempts inactive controls, and
 * forcing 4.5:1 there would make "disabled" indistinguishable from enabled.
 * Large text (3:1) is not modelled — a token doesn't know its font size, so the
 * stricter threshold is the safe one to hold every pairing to.
 *
 * Runs over every theme scripts/themes.ts finds — the shipped ones and the
 * review themes in .storybook/themes/ — so a token change is checked against
 * every palette at once, not only Linen's.
 *
 * Two non-text pairings, at WCAG 1.4.11's 3:1:
 *
 *   - `--focus-ring` on the three neutral surfaces fails the run: a focus
 *     indicator nobody can see is a keyboard user locked out. When the theme
 *     sets a second tone, `--focus-ring-inner`, either tone reaching 3:1 is
 *     enough;
 *   - `--border-normal` on `bg-normal` is reported, not failed. It is the
 *     outline that identifies an input or an outline button, and Linen's sits
 *     near 1.7:1 by choice — whether to raise it is an open decision, so the
 *     check keeps the number visible without blocking.
 *
 * A translucent value (`rgb(… / alpha)`) is composited over the surface it is
 * measured against, the way the browser paints it.
 */
import { type Declarations, type Theme, themes } from "./themes";

const AA_NORMAL_TEXT = 4.5;
const AA_NON_TEXT = 3;

// ---------------------------------------------------------------------------
// Colour maths
// ---------------------------------------------------------------------------

const NAMED: Record<string, string> = { white: "#ffffff", black: "#000000" };

/** Resolve a semantic token to a hex string, following `var()` indirection. */
const resolve_ = (theme: Theme, mode: Declarations, name: string, seen = new Set<string>()): string | null => {
  if (seen.has(name)) return null;
  seen.add(name);
  const raw = mode.get(name) ?? theme.root.get(name);
  if (!raw) return null;
  if (raw.startsWith("#") || raw.startsWith("rgb(")) return raw;
  if (NAMED[raw]) return NAMED[raw];
  const ref = raw.match(/^var\((--[\w-]+)\)$/);
  return ref ? resolve_(theme, mode, ref[1]!, seen) : null;
};

/** `rgb(r g b / a)` painted over an opaque hex, as the browser would. Hex passes through. */
const over = (colour: string, backdrop: string): string => {
  const m = colour.match(/^rgb\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)$/);
  if (!m) return colour;
  const alpha = m[4] === undefined ? 1 : Number(m[4]);
  const under = [0, 2, 4].map((i) => Number.parseInt(backdrop.replace("#", "").slice(i, i + 2), 16));
  return `#${[1, 2, 3]
    .map((i) =>
      Math.round(Number(m[i]) * alpha + under[i - 1]! * (1 - alpha))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
};

const luminance = (hex: string): number => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const channels = [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16) / 255);
  const linear = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
};

const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

// ---------------------------------------------------------------------------
// Pairings
// ---------------------------------------------------------------------------

type Pair = { fg: string; bg: string };

/** `--bg-danger-hovered` → `--fg-on-danger-hovered` */
const onPartner = (bg: string) => bg.replace(/^--bg-/, "--fg-on-");

const NEUTRAL_SURFACES = ["--bg-normal", "--bg-subtle", "--bg-surface"];
// Neutral surfaces carry plain `fg-*` text, not an `fg-on-*` partner; overlay is
// a scrim, never a text background.
const NOT_A_FILL = new Set([...NEUTRAL_SURFACES, "--bg-normal-hovered", "--bg-normal-pressed", "--bg-subtle-hovered", "--bg-subtle-pressed", "--bg-overlay"]);

const pairs = (mode: Declarations): { checked: Pair[]; unpaired: string[] } => {
  const names = [...mode.keys()];
  const checked: Pair[] = [];
  const unpaired: string[] = [];

  for (const bg of names.filter((n) => n.startsWith("--bg-") && !n.endsWith("-disabled") && !NOT_A_FILL.has(n))) {
    const fg = onPartner(bg);
    if (mode.has(fg)) checked.push({ fg, bg });
    // A fill with no `fg-on-*` partner has no defined text colour at all —
    // docs/guide/reference/tokens.md promises every fill has one.
    else unpaired.push(bg);
  }

  for (const fg of names.filter((n) => n.startsWith("--fg-") && !n.startsWith("--fg-on-") && !n.endsWith("-disabled"))) {
    for (const bg of NEUTRAL_SURFACES) checked.push({ fg, bg });
  }

  return { checked, unpaired };
};

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

const failures: string[] = [];
const warnings: string[] = [];
let checkedCount = 0;
const all = themes();

for (const theme of all) {
  for (const [modeName, mode] of [
    ["light", theme.light],
    ["dark", theme.dark],
  ] as const) {
    const where = `${theme.name} ${modeName}`;
    const { checked, unpaired } = pairs(mode);

    for (const name of unpaired) {
      warnings.push(`${where}: ${name} has no ${onPartner(name)} — nothing defines the text colour on that fill`);
    }

    for (const { fg, bg } of checked) {
      const page = resolve_(theme, mode, "--bg-normal");
      const bgRaw = resolve_(theme, mode, bg);
      // A translucent surface (Apple's glass) is measured as painted over the page.
      const bgHex = bgRaw && page ? over(bgRaw, page) : bgRaw;
      const fgRaw = resolve_(theme, mode, fg);
      const fgHex = fgRaw && bgHex ? over(fgRaw, bgHex) : fgRaw;
      if (!fgHex || !bgHex) {
        warnings.push(`${where}: could not resolve ${!fgHex ? fg : bg} to a colour`);
        continue;
      }
      checkedCount++;
      const ratio = contrast(fgHex, bgHex);
      if (ratio < AA_NORMAL_TEXT) {
        failures.push(`${where}: ${fg} (${fgHex}) on ${bg} (${bgHex}) — ${ratio.toFixed(2)}:1, needs ${AA_NORMAL_TEXT}:1`);
      }
    }
  }
}

// Non-text: the focus ring must be seen; the default border is only reported.
const lowBorders: string[] = [];
for (const theme of all) {
  for (const [modeName, mode] of [
    ["light", theme.light],
    ["dark", theme.dark],
  ] as const) {
    const where = `${theme.name} ${modeName}`;
    const ring = resolve_(theme, mode, "--focus-ring");
    // The second tone, if the theme sets one. `transparent` resolves to null.
    const inner = resolve_(theme, mode, "--focus-ring-inner");
    const page = resolve_(theme, mode, "--bg-normal");
    for (const surface of NEUTRAL_SURFACES) {
      const raw = resolve_(theme, mode, surface);
      const bg = raw && page ? over(raw, page) : raw;
      if (!ring || !bg || bg.startsWith("rgb(")) {
        warnings.push(`${where}: could not resolve --focus-ring on ${surface} to a colour`);
        continue;
      }
      checkedCount++;
      // A two-tone indicator is visible if either tone stands out from the
      // surface: that is the point of pairing a dark line with a light one.
      const outer = contrast(over(ring, bg), bg);
      const ratio = inner ? Math.max(outer, contrast(over(inner, bg), bg)) : outer;
      if (ratio < AA_NON_TEXT) {
        const what = inner ? `--focus-ring (${ring}) and --focus-ring-inner (${inner})` : `--focus-ring (${ring})`;
        failures.push(`${where}: ${what} on ${surface} (${bg}) — ${ratio.toFixed(2)}:1, needs ${AA_NON_TEXT}:1`);
      }
    }
    const border = resolve_(theme, mode, "--border-normal");
    if (border && page && !page.startsWith("rgb(")) {
      const ratio = contrast(over(border, page), page);
      if (ratio < AA_NON_TEXT) lowBorders.push(`${where} ${ratio.toFixed(1)}`);
    }
  }
}
if (lowBorders.length > 0) {
  warnings.push(`--border-normal on --bg-normal is under ${AA_NON_TEXT}:1 (reported, not enforced) in: ${lowBorders.join(", ")}`);
}

for (const warning of warnings) console.warn(`⚠ ${warning}`);

if (failures.length > 0) {
  console.error(`\n✗ ${failures.length} of ${checkedCount} pairings fall below WCAG AA:\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error("\nFix the value in that theme's files (src/theme/<name>/ or .storybook/themes/<name>.css), or state why the pairing is exempt.");
  process.exit(1);
}

console.log(`✓ ${checkedCount} token pairings across ${all.length} themes meet WCAG AA (${AA_NORMAL_TEXT}:1 text, ${AA_NON_TEXT}:1 focus ring)`);
