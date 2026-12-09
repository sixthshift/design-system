/**
 * Ask a fresh agent the questions in evals/docs/questions.ts, several times
 * each, in a scratch consumer project that has only the packed package
 * installed. Reports how often each answer is right, which also measures how
 * consistent the answers are.
 *
 * The consumer gets the agent instructions the guide recommends
 * (docs/guide/README.md, "Pointing an agent here"), so this tests the setup we
 * tell people to use. The agent may only read files: Read, Grep, Glob.
 *
 * It calls the `claude` CLI, so it costs model usage and isn't part of CI. Run
 * the build first; it packs `dist/`.
 *
 *   bun run eval:docs                     every question, five times each
 *   bun run eval:docs --runs 2            fewer runs
 *   bun run eval:docs --only keyboard     one question
 *   bun run eval:docs --model <model>     a specific model
 */

/// <reference types="bun" />

import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { QUESTIONS } from "../evals/docs/questions";

const ROOT = resolve(import.meta.dir, "..");
const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
};
const RUNS = Number(arg("runs") ?? 5);
const ONLY = arg("only");
const MODEL = arg("model");
const CONCURRENCY = Number(arg("concurrency") ?? 4);

// A consumer project with only the packed package in node_modules.
const consumer = mkdtempSync(join(tmpdir(), "ds-docs-eval-"));
const packDir = join(consumer, ".pack");
mkdirSync(packDir);
execFileSync("npm", ["pack", "--ignore-scripts", "--pack-destination", packDir], { cwd: ROOT, stdio: "ignore" });
const tarball = readdirSync(packDir).find((f) => f.endsWith(".tgz"));
if (!tarball) throw new Error("npm pack produced no tarball");
const installed = join(consumer, "node_modules", "@sixthshift", "design-system");
mkdirSync(installed, { recursive: true });
execFileSync("tar", ["-xzf", join(packDir, tarball), "-C", installed, "--strip-components=1"]);
writeFileSync(join(consumer, "package.json"), JSON.stringify({ name: "consumer", private: true, dependencies: { "@sixthshift/design-system": "*" } }, null, 2));
writeFileSync(
  join(consumer, "CLAUDE.md"),
  "Before building UI, read node_modules/@sixthshift/design-system/docs/guide/README.md\nand follow the docs it points to.\n"
);

type Result = { id: string; run: number; pass: boolean; answer: string };

function ask(question: (typeof QUESTIONS)[number], run: number): Promise<Result> {
  const prompt = `This project uses @sixthshift/design-system, installed in node_modules. Answer from the package's own files, in at most three sentences.\n\nQuestion: ${question.ask}`;
  const args = ["-p", prompt, "--output-format", "json", "--allowedTools", "Read,Grep,Glob"];
  if (MODEL) args.push("--model", MODEL);
  return new Promise((done) => {
    const child = spawn("claude", args, { cwd: consumer });
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += chunk;
    });
    child.on("close", () => {
      let answer = out;
      try {
        answer = (JSON.parse(out) as { result?: string }).result ?? out;
      } catch {}
      done({ id: question.id, run, pass: question.expect.every((pattern) => pattern.test(answer)), answer: answer.trim() });
    });
  });
}

const jobs = QUESTIONS.filter((q) => !ONLY || q.id === ONLY).flatMap((q) => Array.from({ length: RUNS }, (_, run) => () => ask(q, run + 1)));
const results: Result[] = [];
async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const result = await job();
    results.push(result);
    process.stderr.write(result.pass ? "." : "x");
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
process.stderr.write("\n");

console.log("\n| Job | Question | Right |\n| --- | --- | --- |");
let right = 0;
for (const q of QUESTIONS.filter((q) => !ONLY || q.id === ONLY)) {
  const mine = results.filter((r) => r.id === q.id);
  const passed = mine.filter((r) => r.pass).length;
  right += passed;
  console.log(`| ${q.job} | ${q.id} | ${passed}/${mine.length} |`);
}
console.log(`\n${right}/${results.length} right.`);
for (const r of results.filter((r) => !r.pass)) console.log(`\n✗ ${r.id} run ${r.run}:\n${r.answer.slice(0, 600)}`);
const log = join(ROOT, "evals", "docs", "last-run.json");
writeFileSync(log, `${JSON.stringify(results, null, 2)}\n`);
console.log(`\nAnswers: ${log}`);
