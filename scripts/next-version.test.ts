import { describe, expect, it } from "vitest";

import { bumpFor, changelogFor, nextVersion, ships, strongestBump } from "./next-version";

/** Commits arrive as `subject\x1fbody`. */
const commit = (subject: string, body = "") => `${subject}\x1f${body}`;
/** As git log gives them, with the changed paths. */
const touching = (subject: string, ...paths: string[]) => `${subject}\x1f\x1f\n${paths.join("\n")}`;

describe("bumpFor", () => {
  it.each(["feat: add Drawer", "feat(select): searchable mode"])("treats %s as a minor", (subject) => {
    expect(bumpFor(commit(subject))).toBe("minor");
  });

  it.each([
    "fix: clamp progress",
    "fix(card): padding",
    "perf: memoise day grid",
    "refactor: flatten",
    "build: tsup",
    "revert: restore the barrel export",
  ])("treats %s as a patch", (subject) => {
    expect(bumpFor(commit(subject))).toBe("patch");
  });

  it.each(["chore: bump deps", "ci: cache browsers", "docs: readme", "test: cover boundaries", "style: sort classes"])("treats %s as no release", (subject) => {
    expect(bumpFor(commit(subject))).toBeNull();
  });

  it.each(["feat!: drop React 17", "fix(temporal)!: rename export"])("treats the ! marker in %s as breaking", (subject) => {
    expect(bumpFor(commit(subject))).toBe("major");
  });

  it("treats a BREAKING CHANGE footer as breaking even on a non-feat type", () => {
    expect(bumpFor(commit("refactor: rename module", "BREAKING CHANGE: ./temporal is now ./date-time"))).toBe("major");
  });

  it("accepts the hyphenated BREAKING-CHANGE spelling", () => {
    expect(bumpFor(commit("chore: restructure", "BREAKING-CHANGE: dropped the barrel export"))).toBe("major");
  });

  it("treats a BREAKING CHANGE footer as breaking even on a type that releases nothing", () => {
    expect(bumpFor(commit("chore: restructure", "BREAKING CHANGE: dropped the barrel export"))).toBe("major");
  });

  it("still reads the footer when trailers follow it", () => {
    const body = "BREAKING CHANGE: dropped the barrel export\n\nCo-Authored-By: Someone <someone@example.com>";
    expect(bumpFor(commit("refactor: rename module", body))).toBe("major");
  });

  // Regression: `/^BREAKING CHANGE:/m` promoted commit 5a61bc8 — a `ci:` commit
  // whose prose wrapped so that "BREAKING CHANGE:" began a line mid-paragraph.
  it("ignores a wrapped mention that begins a line without opening a paragraph", () => {
    const body = "A renamed export needs feat!: or a\nBREAKING CHANGE: footer — filed as refactor: it understates.";
    expect(bumpFor(commit("ci: document the split", body))).toBeNull();
  });

  it("ignores a breaking-sounding phrase that is not a footer", () => {
    expect(bumpFor(commit("fix: stop breaking change detection", "this mentions BREAKING CHANGE mid-sentence"))).toBe("patch");
  });

  // A change that shipped unversioned is worse than one versioned too small.
  it.each(["update stuff", "Merge branch 'main'", "wip", "fix typo without a prefix"])("treats the unconventional subject %s as a patch", (subject) => {
    expect(bumpFor(commit(subject))).toBe("patch");
  });

  it("is case-insensitive about the type", () => {
    expect(bumpFor(commit("Docs: readme"))).toBeNull();
    expect(bumpFor(commit("Feat: add Drawer"))).toBe("minor");
  });
});

describe("ships", () => {
  it.for([
    "src/components/Button/Button.tsx",
    "src/components/Button/button.recipe.css",
    "src/theming/mapping.css",
    "package.json",
    "README.md",
  ])("ships %s", (path) => {
    expect(ships(path)).toBe(true);
  });

  it.for([
    "src/stories/patterns/Overview.mdx",
    "src/components/Button/Button.stories.tsx",
    "src/components/Button/Button.test.tsx",
    "src/components/Button/__screenshots__/Button.visual.test.tsx/a.png",
    "src/testing/visual.tsx",
    ".storybook/preview.tsx",
    "scripts/next-version.ts",
    ".github/workflows/ci.yml",
  ])("does not ship %s", (path) => {
    expect(ships(path)).toBe(false);
  });
});

describe("bumpFor with paths", () => {
  it("releases nothing when no path ships, whatever the type", () => {
    expect(bumpFor(touching("feat(storybook): group the sidebar", ".storybook/preview.tsx", "src/stories/overview/Overview.mdx"))).toBeNull();
    expect(bumpFor(touching("fix(patterns): type the stories", "src/stories/patterns/patterns.visual.test.tsx"))).toBeNull();
  });

  it("releases by type when any path ships", () => {
    expect(bumpFor(touching("feat: add DropdownMenu", "src/components/DropdownMenu/DropdownMenu.tsx", "src/stories/patterns/x.tsx"))).toBe("minor");
  });

  it("still releases nothing for a non-releasing type that touches shipped code", () => {
    expect(bumpFor(touching("docs: reword a comment", "src/components/Button/Button.tsx"))).toBeNull();
  });

  it("falls back to the type when no paths are known", () => {
    expect(bumpFor(touching("feat: add Drawer"))).toBe("minor");
  });
});

describe("strongestBump", () => {
  it("returns null for an empty range", () => {
    expect(strongestBump([])).toBeNull();
  });

  it("returns null when every commit releases nothing", () => {
    expect(strongestBump([commit("docs: readme"), commit("test: cover boundaries")])).toBeNull();
  });

  it("takes the strongest bump in the range, not the last", () => {
    expect(strongestBump([commit("feat: add Drawer"), commit("fix: clamp progress")])).toBe("minor");
    expect(strongestBump([commit("feat!: drop React 17"), commit("feat: add Drawer")])).toBe("major");
  });

  it("ignores unreleasable commits alongside releasable ones", () => {
    expect(strongestBump([commit("chore: bump deps"), commit("fix: clamp progress")])).toBe("patch");
  });
});

describe("nextVersion", () => {
  describe("at 1.0.0 and above", () => {
    it.each([
      ["major", "2.0.0"],
      ["minor", "1.3.0"],
      ["patch", "1.2.4"],
    ] as const)("bumps %s to %s", (bump, expected) => {
      expect(nextVersion("1.2.3", bump)).toBe(expected);
    });
  });

  describe("below 1.0.0", () => {
    it("moves the minor for a breaking change rather than declaring 1.0.0", () => {
      expect(nextVersion("0.1.0", "major")).toBe("0.2.0");
    });

    it("moves the minor for a feature", () => {
      expect(nextVersion("0.1.0", "minor")).toBe("0.2.0");
    });

    it("moves the patch for a fix", () => {
      expect(nextVersion("0.1.0", "patch")).toBe("0.1.1");
    });

    it("carries a two-digit minor rather than rolling over", () => {
      expect(nextVersion("0.9.0", "major")).toBe("0.10.0");
    });

    it("never reaches 1.0.0 automatically", () => {
      for (const bump of ["major", "minor", "patch"] as const) {
        expect(nextVersion("0.9.9", bump).startsWith("0.")).toBe(true);
      }
    });
  });
});

describe("changelogFor", () => {
  const entry = changelogFor(
    [
      commit("chore(release): v0.12.1 [skip ci]"),
      commit("feat(data-list): add DataList"),
      commit("docs: rewrite the guide"),
      commit("fix(select): clear button overlapped the chevron"),
      commit("refactor: flatten"),
      commit("refactor(theme)!: role-named ramps", "Why.\n\nBREAKING CHANGE: --color-blue-* is now --color-brand-*.\n\nCo-Authored-By: Someone <a@b.c>"),
    ],
    "0.13.0",
    "2026-12-07"
  );

  it("heads the entry with the version and date", () => {
    expect(entry.startsWith("## 0.13.0 (2026-12-07)\n")).toBe(true);
  });

  it("puts breaking changes first, with their migration note and without trailers", () => {
    expect(entry.indexOf("### Breaking")).toBeLessThan(entry.indexOf("### Features"));
    expect(entry).toContain("- refactor(theme)!: role-named ramps\n  --color-blue-* is now --color-brand-*.");
    expect(entry).not.toContain("Co-Authored-By");
  });

  it("groups features, fixes and internal changes", () => {
    expect(entry).toMatch(/### Features\n\n- feat\(data-list\): add DataList/);
    expect(entry).toMatch(/### Fixes\n\n- fix\(select\)/);
    expect(entry).toMatch(/### Internal\n\n- refactor: flatten/);
  });

  it("leaves out what releases nothing, and the release commit", () => {
    expect(entry).not.toContain("docs:");
    expect(entry).not.toContain("chore(release)");
  });
});
