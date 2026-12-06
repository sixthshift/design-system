/**
 * Every theme the checks hold to the contract: the shipped ones in
 * `src/theme/<name>/`, and the review themes in `.storybook/themes/<name>.css`.
 *
 * The checks used to read `src/theme/linen/` directly, so the promise that a
 * theme is replaceable was never tested against a second one. This module
 * finds them all and reduces each to the same three declaration maps, so a
 * check is written once and runs over every theme.
 *
 * Both layouts are plain CSS with no nesting. Blocks are classified by their
 * selector, not their position:
 *
 *   - any selector naming `[data-theme="dark"]` is the dark block;
 *   - one naming `[data-theme="light"]` or `:not([data-theme])` is light;
 *   - anything else is mode-free (ramps, radius, shadows, fonts).
 *
 * Every theme is read on top of src/theming/mapping.css, which declares the
 * semantic tokens from the ramps, so a theme's mode blocks hold only its
 * departures.
 *
 * Several blocks of one kind merge in source order, later winning, as the
 * cascade would (they all carry the same specificity within a theme).
 * Review-theme selectors also carry `[data-theme-name="<id>"]`; that only
 * scopes them in Storybook and does not change which block is which.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export type Declarations = Map<string, string>;

export type Theme = {
  /** The folder or file name: `linen`, `gov-uk`. */
  name: string;
  /** Source files, relative to the repo root, for error messages. */
  files: string[];
  /** Mode-free declarations: palette, radius, shadows, fonts. */
  root: Declarations;
  light: Declarations;
  dark: Declarations;
};

const parse = (css: string) => {
  const root: Declarations = new Map();
  const light: Declarations = new Map();
  const dark: Declarations = new Map();
  const uncommented = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector, body] of uncommented.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const target = selector!.includes('[data-theme="dark"]')
      ? dark
      : selector!.includes('[data-theme="light"]') || selector!.includes(":not([data-theme])")
        ? light
        : root;
    for (const [, name, value] of body!.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) target.set(name!, value!.trim());
  }
  return { root, light, dark };
};

/**
 * The standard mapping every theme starts from: each semantic token as a step
 * on the role-named ramps. Parsed first, so a theme's own mode blocks
 * override it token by token, as they do in the cascade.
 */
export const MAPPING = join(ROOT, "src", "theming", "mapping.css");

const load = (name: string, paths: string[]): Theme => ({
  name,
  files: paths.map((p) => relative(ROOT, p)),
  ...parse([MAPPING, ...paths].map((p) => readFileSync(p, "utf8")).join("\n")),
});

/** A shipped theme: its folder's palette.css (if any) and theme.css. */
const shipped = (): Theme[] => {
  const dir = join(ROOT, "src", "theme");
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => load(e.name, ["palette.css", "theme.css"].map((f) => join(dir, e.name, f)).filter(existsSync)));
};

/** A review theme: one self-contained file. */
const review = (): Theme[] => {
  const dir = join(ROOT, ".storybook", "themes");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".css"))
    .sort()
    .map((f) => load(basename(f, ".css"), [join(dir, f)]));
};

export const themes = (): Theme[] => [...shipped(), ...review()];

/** The theme every other is measured against: what it declares is the contract. */
export const REFERENCE = "linen";
