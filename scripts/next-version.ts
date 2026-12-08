/**
 * Derives the next semver from Conventional Commit messages since the last v* tag.
 *
 * Prints the bare version (`0.2.0`) to stdout, or nothing at all when the range
 * holds no releasable commit — version.yml reads silence as "skip".
 *
 * The last tag, not package.json, is the reference point for what is already
 * released: a hand-edited manifest then cannot skip or replay a version. The
 * exception is the first release, which has no tag to count from and so ships
 * the version package.json declares.
 *
 *   bun run scripts/next-version.ts
 *   bun run scripts/next-version.ts --explain
 *   bun run scripts/next-version.ts --changelog 0.13.0   # the CHANGELOG.md entry for that version
 *
 * The changelog is generated from the same commit walk, never hand-written
 * (plans/06): version.yml prepends the entry to CHANGELOG.md in the release
 * commit itself, so the file and the tag cannot disagree.
 */

/// <reference types="bun" />
// Bun's ambient types are referenced here rather than in tsconfig's `types`,
// which is deliberately empty: this file needs `Bun` and `import.meta.dir`, and
// scoping the reference to the scripts that use them keeps those globals out of
// the library's own compilation (tsconfig.build.json compiles src/ only).

type Bump = "major" | "minor" | "patch";

const RANK: Record<Bump, number> = { patch: 0, minor: 1, major: 2 };

const CONVENTIONAL = /^(\w+)(?:\([^)]*\))?(!)?:/;

/**
 * A BREAKING CHANGE footer opens a paragraph; matching it anywhere a line begins
 * is not enough. Commit 5a61bc8's body wraps the prose "a renamed export needs
 * feat!: or a / BREAKING CHANGE: footer" across two lines, which a plain `^`
 * with the `m` flag reads as a footer and promotes a `ci:` commit to breaking.
 */
const BREAKING_FOOTER = /(?:^|\n[ \t]*\n)BREAKING[ -]CHANGE:/;

/**
 * Types that describe work on the repository rather than a change that can reach
 * the published tarball. The line is reachability, not importance: this package
 * ships raw `src/`, so `refactor:` alters the bytes a consumer receives and
 * `build:` alters what the bundler emits into `dist/`. Tests, workflows,
 * formatting and prose do not ship, so they earn no version of their own — they
 * ride the next real one.
 */
const UNRELEASABLE = new Set(["docs", "test", "chore", "style", "ci"]);

/**
 * Whether a changed path reaches the published tarball: package.json's
 * `files` (src/ less its tests, stories and screenshots) plus what npm always
 * packs. The type is a claim about the change; the paths are the evidence.
 * `feat(storybook): …` once counted as a feature although nothing it touched
 * ships, so a commit whose paths are all known and none of them ship releases
 * nothing, whatever its type says.
 */
export function ships(path: string): boolean {
  if (["package.json", "README.md", "CHANGELOG.md"].includes(path) || path.startsWith("LICENSE")) return true;
  if (!path.startsWith("src/")) return false;
  if (path.startsWith("src/stories/") || path.startsWith("src/testing/")) return false;
  return !/(\.test\.tsx?$|\.stories\.tsx$|\/__tests__\/|\/__screenshots__\/)/.test(path);
}

const run = (cmd: string[]): string => {
  const { stdout, exitCode, stderr } = Bun.spawnSync(cmd);
  if (exitCode !== 0) throw new Error(`${cmd.join(" ")} failed: ${new TextDecoder().decode(stderr)}`);
  return new TextDecoder().decode(stdout).trim();
};

/** Newest v* tag by semver order, or null on a repository that has never released. */
function lastTag(): string | null {
  const tags = run(["git", "tag", "--list", "v*", "--sort=-v:refname"]).split("\n").filter(Boolean);
  return tags[0] ?? null;
}

function commitsSince(tag: string | null): string[] {
  // \x1e%s\x1f%b\x1f, then --name-only's file list: each commit becomes
  // `subject\x1fbody\x1fpaths`, which survives multi-line bodies.
  const range = tag ? `${tag}..HEAD` : "HEAD";
  const raw = run(["git", "log", range, "--name-only", "--format=%x1e%s%x1f%b%x1f"]);
  return raw
    .split("\x1e")
    .map((c) => c.trim())
    .filter(Boolean);
}

/**
 * One commit (`subject\x1fbody`, optionally `\x1fpaths` one per line) → the
 * bump it earns, or null for no release.
 */
export function bumpFor(commit: string): Bump | null {
  const [subject = "", body = "", files] = commit.split("\x1f");

  // Nothing it touched ships, so there is nothing to version, breaking or not.
  const paths =
    files
      ?.split("\n")
      .map((path) => path.trim())
      .filter(Boolean) ?? [];
  if (paths.length > 0 && !paths.some(ships)) return null;

  // `feat!:` / `fix(scope)!:` and a BREAKING CHANGE footer both mean breaking.
  const parsed = CONVENTIONAL.exec(subject);
  if (parsed?.[2] || BREAKING_FOOTER.test(body)) return "major";

  // An unconventional subject still changed the package. Shipping a change
  // unversioned is worse than shipping it undersized, so it counts as a patch
  // rather than disappearing.
  if (!parsed) return "patch";

  const type = parsed[1]?.toLowerCase() ?? "";
  if (UNRELEASABLE.has(type)) return null;
  return type === "feat" ? "minor" : "patch";
}

export function strongestBump(commits: string[]): Bump | null {
  let strongest: Bump | null = null;
  for (const commit of commits) {
    const bump = bumpFor(commit);
    if (bump && (!strongest || RANK[bump] > RANK[strongest])) strongest = bump;
  }
  return strongest;
}

export function nextVersion(current: string, bump: Bump): string {
  const [major = 0, minor = 0, patch = 0] = current.split(".").map(Number);

  // Below 1.0.0 the public API is not yet stable, so a breaking change moves the
  // minor rather than declaring 1.0.0 on the library's behalf. Going 1.0.0 stays
  // a deliberate, manual act.
  if (major === 0) {
    if (bump === "major" || bump === "minor") return `0.${minor + 1}.0`;
    return `0.${minor}.${patch + 1}`;
  }

  if (bump === "major") return `${major + 1}.0.0`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

/** Where a commit is listed in the changelog, or null when it is not. */
type Section = "Breaking" | "Features" | "Fixes" | "Internal";
const SECTIONS: Section[] = ["Breaking", "Features", "Fixes", "Internal"];

function sectionFor(commit: string): Section | null {
  const bump = bumpFor(commit);
  if (bump === null) return null;
  if (bump === "major") return "Breaking";
  const type = CONVENTIONAL.exec(commit.split("\x1f")[0] ?? "")?.[1]?.toLowerCase();
  if (type === "feat") return "Features";
  if (type === "fix" || type === "perf") return "Fixes";
  return "Internal";
}

/** The `BREAKING CHANGE:` footer's text, up to the next blank line or trailer. */
function breakingNote(body: string): string | null {
  const match = /(?:^|\n[ \t]*\n)BREAKING[ -]CHANGE:\s*([\s\S]*?)(?:\n[ \t]*\n|\n[\w-]+: |$)/.exec(body);
  return match?.[1] ? match[1].replace(/\s+/g, " ").trim() : null;
}

/**
 * One version's CHANGELOG.md entry: breaking changes first, with their
 * migration note, since below 1.0 they ride a minor bump and are easy to miss.
 * Commits that release nothing (docs, tests, chores) are left out, as is the
 * release commit itself.
 */
export function changelogFor(commits: string[], version: string, date: string): string {
  const grouped = new Map<Section, string[]>();
  for (const commit of commits) {
    const [subject = "", body = ""] = commit.split("\x1f");
    if (subject.startsWith("chore(release):")) continue;
    const section = sectionFor(commit);
    if (!section) continue;
    const note = section === "Breaking" ? breakingNote(body) : null;
    const line = `- ${subject}${note ? `\n  ${note}` : ""}`;
    grouped.set(section, [...(grouped.get(section) ?? []), line]);
  }
  const parts = [`## ${version} (${date})`];
  for (const section of SECTIONS) {
    const lines = grouped.get(section);
    if (lines) parts.push(`### ${section}\n\n${lines.join("\n")}`);
  }
  return `${parts.join("\n\n")}\n`;
}

if (import.meta.main) {
  const changelogAt = Bun.argv.indexOf("--changelog");
  if (changelogAt !== -1) {
    const version = Bun.argv[changelogAt + 1];
    if (!version) throw new Error("--changelog needs the version it describes, e.g. --changelog 0.13.0");
    // Dated by the commit being released, not the clock, so a re-run gives the same entry.
    console.log(changelogFor(commitsSince(lastTag()), version, run(["git", "log", "-1", "--format=%cs"])));
    process.exit(0);
  }

  const explain = Bun.argv.includes("--explain");
  const tag = lastTag();
  const commits = commitsSince(tag);

  if (explain) {
    for (const commit of commits) {
      console.error(`  ${(bumpFor(commit) ?? "none").padEnd(5)}  ${commit.split("\x1f")[0]}`);
    }
  }

  const bump = strongestBump(commits);
  const declared = (await Bun.file("package.json").json()).version as string;
  const next = bump === null ? null : tag ? nextVersion(tag.replace(/^v/, ""), bump) : declared;

  if (explain) {
    console.error(`\n  since:   ${tag ?? "(no tag yet — all history)"}`);
    console.error(`  commits: ${commits.length}`);
    console.error(`  bump:    ${bump ?? "none"}`);
    console.error(`  current: ${tag ? tag.replace(/^v/, "") : `${declared} (declared — first release)`}`);
    console.error(`  next:    ${next ?? "(no release)"}`);
  }

  if (next) console.log(next);
}
