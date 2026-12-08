import { Text } from "@sixthshift/design-system/text";
import { useState } from "react";
import { type Declaration, rootDeclarations } from "../read-theme-source";

/**
 * A whole theme, ready to paste: Linen's own mode-free block, written out the
 * way a consumer writes theirs.
 *
 * Since the semantic tokens moved into the shared mapping
 * (src/theming/mapping.css), this block *is* a theme: five colour ramps, the
 * shape, the fonts. Everything per mode follows from the ramps, so there is
 * nothing per mode to copy. Read from the theme source, so it cannot drift.
 *
 * Story-only. `src/stories` is excluded from the published package.
 */

/** The hue each Linen ramp is, named in the emitted comment so the reader knows what they're replacing. */
const LINEN_HUE: Record<string, string> = { neutral: "sand, a warm grey", brand: "blue", success: "green", warning: "amber", danger: "red" };

/** The sections of the block, in the order a reader decides them, each with the comment it is emitted under. */
const SECTIONS: { match: (name: string) => boolean; comment: string }[] = [
  {
    match: (name) => name.startsWith("color-"),
    comment: `Colours: five ramps, 50 the lightest and 950 the darkest. Every colour in
     the library is a step on one of them. Keep each step about as light as
     Linen's and change the hue, and the text stays readable.`,
  },
  { match: (name) => name.startsWith("border-radius-"), comment: "Corners: md is the default. 0 for square." },
  { match: (name) => name.startsWith("border-width-"), comment: "Border thickness: default is every border, thick the few heavier edges." },
  {
    match: (name) => name.startsWith("box-shadow-"),
    comment: "Shadows: xs controls, sm cards, md raised panels, lg menus and dialogs. 0 0 #0000 for none.",
  },
  { match: (name) => name.startsWith("focus-ring-"), comment: "Focus ring size. Its colour follows the brand ramp." },
  { match: (name) => name === "surface-blur", comment: "Blur behind menus, popovers and dialogs. 0px for none." },
  { match: (name) => name === "disabled-opacity", comment: "How far a disabled control fades: lower is fainter." },
  { match: (name) => name.startsWith("font-"), comment: "Fonts: the interface, code, and long-form text." },
];

function emit(declarations: Declaration[]): string {
  const lines: string[] = [];
  for (const section of SECTIONS) {
    const own = declarations.filter((declaration) => section.match(declaration.name));
    if (own.length === 0) continue;
    lines.push(`${lines.length > 0 ? "\n" : ""}  /* ${section.comment} */`);
    let ramp = "";
    for (const { name, value } of own) {
      const role = /^color-([a-z]+)-\d+$/.exec(name)?.[1];
      if (role && role !== ramp) {
        lines.push(`${ramp ? "\n" : ""}  /* ${role} (Linen's is ${LINEN_HUE[role] ?? role}) */`);
        ramp = role;
      }
      lines.push(`  --${name}: ${value};`);
    }
  }
  return `:root {\n${lines.join("\n")}\n}`;
}

/** Everything the template covers: the theme's own mode-free declarations, less its identity. */
export function templateDeclarations(): Declaration[] {
  return rootDeclarations().filter((declaration) => SECTIONS.some((section) => section.match(declaration.name)));
}

export function ThemeTemplate() {
  const [copied, setCopied] = useState(false);
  const css = emit(templateDeclarations());

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
    } catch {
      // Clipboard access can be denied outright; the CSS is selectable anyway.
      setCopied(false);
    }
  };

  return (
    <div className="sb-unstyled flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-border-normal bg-bg-normal px-3 py-1.5 text-fg-normal text-sm hover:bg-bg-subtle"
        >
          {copied ? "Copied" : "Copy CSS"}
        </button>
        <Text as="span" className="text-fg-subtle text-xs">
          Linen's values. Change what you want; delete the rest and it stays as Linen's.
        </Text>
      </div>
      <pre className="max-h-[32rem] overflow-auto rounded-lg border border-border-normal bg-bg-subtle p-4 font-mono text-[11px] text-fg-normal leading-relaxed">
        <code>{css}</code>
      </pre>
    </div>
  );
}
