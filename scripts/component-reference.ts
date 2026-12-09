/**
 * Write docs/guide/reference/components.md: every component's own props, with
 * their allowed values, defaults and descriptions, as plain text an agent or a
 * person can read without running anything.
 *
 * Everything in it comes from the source, so it can't drift on its own:
 *
 *   - Props are the ones each component's `*Props` type declares itself, not
 *     the HTML attributes it inherits.
 *   - Allowed values are the closed union behind a `Loose<T>` type. An open
 *     axis (any string a theme defines) says so.
 *   - Defaults are read from the implementation: the component's parameter
 *     destructuring, or cva's `defaultVariants`. A prop's `@default` tag must
 *     agree with it.
 *   - Descriptions are the props' doc comments, without the `@default` tag.
 *   - Keyboard behaviour is the component's `@keyboard` doc tag: a list of
 *     keys and what they do, kept on the component beside the code it
 *     describes.
 *
 * Run the build first. A component that imports another through the package's
 * own path (`Toast` reads `@sixthshift/design-system/message`) resolves to the
 * built `.d.ts`, so a stale `dist/` gives stale descriptions. CI runs this after
 * the build, beside `check:api`, which has the same dependency.
 *
 *   bun run scripts/component-reference.ts            rewrite the reference
 *   bun run scripts/component-reference.ts --check    fail if it would change,
 *                                                     or a @default disagrees
 */

/// <reference types="bun" />

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";

const ROOT = resolve(import.meta.dir, "..");
const OUTPUT = resolve(ROOT, "docs", "guide", "reference", "components.md");

export type Prop = {
  name: string;
  symbol: ts.Symbol;
  values: string;
  description: string;
  implDefault: string | undefined;
  tagDefault: string | undefined;
};

export type Component = { subpath: string; name: string; props: Prop[]; keyboard: string | undefined; symbol: ts.Symbol };

/** Literal text of an initializer, or undefined when it isn't a plain literal. */
function literal(node: ts.Expression): string | undefined {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return JSON.stringify(node.text);
  if (ts.isNumericLiteral(node)) return node.text;
  if (node.kind === ts.SyntaxKind.TrueKeyword) return "true";
  if (node.kind === ts.SyntaxKind.FalseKeyword) return "false";
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) return `-${node.operand.text}`;
  return undefined;
}

export function collect(): Component[] {
  const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8")) as { exports: Record<string, unknown> };
  const entries: [string, string][] = [];
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const types = typeof target === "object" && target ? (target as { types?: string }).types : undefined;
    if (!types?.startsWith("./dist/components/")) continue;
    const source = resolve(ROOT, types.replace("./dist/", "src/").replace(/\.d\.ts$/, ".ts"));
    if (existsSync(source)) entries.push([subpath, source]);
  }

  const config = ts.parseJsonConfigFileContent(ts.readConfigFile(resolve(ROOT, "tsconfig.json"), ts.sys.readFile).config, ts.sys, ROOT);
  const program = ts.createProgram(
    entries.map(([, file]) => file),
    config.options
  );
  const checker = program.getTypeChecker();
  const resolveAlias = (s: ts.Symbol) => (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s);

  /** The function that renders a component: unwraps forwardRef(…), Object.assign(Root, …), memo(…) and aliases. */
  const implementation = (symbol: ts.Symbol): ts.FunctionLikeDeclaration | undefined => {
    const seen = new Set<ts.Node>();
    const visit = (node: ts.Node | undefined): ts.FunctionLikeDeclaration | undefined => {
      if (!node || seen.has(node)) return undefined;
      seen.add(node);
      if (ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isFunctionDeclaration(node)) return node;
      if (ts.isVariableDeclaration(node)) return visit(node.initializer);
      if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node) || ts.isSatisfiesExpression(node)) return visit(node.expression);
      if (ts.isCallExpression(node)) {
        for (const arg of node.arguments) {
          const found = visit(arg);
          if (found) return found;
        }
      }
      if (ts.isIdentifier(node)) {
        const target = checker.getSymbolAtLocation(node);
        for (const d of (target ? resolveAlias(target) : undefined)?.declarations ?? []) {
          const found = visit(d);
          if (found) return found;
        }
      }
      return undefined;
    };
    for (const d of resolveAlias(symbol).declarations ?? []) {
      const found = visit(d);
      if (found) return found;
    }
    return undefined;
  };

  /** Defaults from the props destructuring (in the parameter list or the body), then cva's defaultVariants. */
  const implementationDefaults = (fn: ts.FunctionLikeDeclaration): Map<string, string> => {
    const defaults = new Map<string, string>();
    const fromPattern = (pattern: ts.ObjectBindingPattern) => {
      for (const el of pattern.elements) {
        const value = el.initializer && literal(el.initializer);
        if (value !== undefined) defaults.set((el.propertyName ?? el.name).getText(), value);
      }
    };
    const param = fn.parameters[0];
    if (param && ts.isObjectBindingPattern(param.name)) fromPattern(param.name);
    if (param && ts.isIdentifier(param.name) && fn.body && ts.isBlock(fn.body)) {
      const propsName = param.name.text;
      for (const statement of fn.body.statements) {
        if (!ts.isVariableStatement(statement)) continue;
        for (const decl of statement.declarationList.declarations) {
          if (ts.isObjectBindingPattern(decl.name) && decl.initializer && ts.isIdentifier(decl.initializer) && decl.initializer.text === propsName) {
            fromPattern(decl.name);
          }
        }
      }
    }
    const visit = (node: ts.Node) => {
      if (ts.isPropertyAssignment(node) && node.name.getText() === "defaultVariants" && ts.isObjectLiteralExpression(node.initializer)) {
        for (const p of node.initializer.properties) {
          if (!ts.isPropertyAssignment(p) || defaults.has(p.name.getText())) continue;
          const value = literal(p.initializer);
          if (value !== undefined) defaults.set(p.name.getText(), value);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(fn.getSourceFile());
    return defaults;
  };

  /**
   * Defaults a component sets itself, plus those of the components it hands its
   * props to: `{...props}` spread whole (ToggleGroup into ToggleGroupSingle), or
   * one prop passed by name (`weekStartsOn={weekStartsOn}`, Calendar into
   * CalendarView). Where two inner components disagree, no default is claimed.
   */
  const defaultsFollowingProps = (fn: ts.FunctionLikeDeclaration, depth: number): Map<string, string> => {
    const defaults = implementationDefaults(fn);
    if (depth === 0 || !fn.body) return defaults;
    const param = fn.parameters[0];
    const propsName = param && ts.isIdentifier(param.name) ? param.name.text : undefined;
    const inherited = new Map<string, string | null>();
    const take = (name: string, value: string) => {
      if (defaults.has(name)) return;
      const prev = inherited.get(name);
      inherited.set(name, prev === undefined || prev === value ? value : null);
    };
    const visit = (node: ts.Node) => {
      const element = ts.isJsxSelfClosingElement(node) ? node : ts.isJsxElement(node) ? node.openingElement : undefined;
      if (element) {
        const tag = checker.getSymbolAtLocation(element.tagName);
        const inner = tag && implementation(tag);
        if (inner && inner !== fn) {
          const innerDefaults = defaultsFollowingProps(inner, depth - 1);
          for (const attr of element.attributes.properties) {
            if (ts.isJsxSpreadAttribute(attr) && propsName && ts.isIdentifier(attr.expression) && attr.expression.text === propsName) {
              for (const [name, value] of innerDefaults) take(name, value);
            } else if (ts.isJsxSpreadAttribute(attr) && ts.isIdentifier(attr.expression)) {
              // `{...viewProps}` where `const viewProps = { weekStartsOn, showFooter: footer, … }`
              const local = checker.getSymbolAtLocation(attr.expression)?.valueDeclaration;
              let object = local && ts.isVariableDeclaration(local) ? local.initializer : undefined;
              while (object && (ts.isAsExpression(object) || ts.isSatisfiesExpression(object) || ts.isParenthesizedExpression(object)))
                object = object.expression;
              if (object && ts.isObjectLiteralExpression(object)) {
                for (const property of object.properties) {
                  if (ts.isShorthandPropertyAssignment(property)) {
                    const value = innerDefaults.get(property.name.text);
                    if (value !== undefined) take(property.name.text, value);
                  } else if (ts.isPropertyAssignment(property) && ts.isIdentifier(property.initializer)) {
                    const value = innerDefaults.get(property.name.getText());
                    if (value !== undefined) take(property.initializer.text, value);
                  }
                }
              }
            } else if (
              ts.isJsxAttribute(attr) &&
              attr.initializer &&
              ts.isJsxExpression(attr.initializer) &&
              attr.initializer.expression &&
              ts.isIdentifier(attr.initializer.expression)
            ) {
              const passed = attr.initializer.expression.text;
              const value = innerDefaults.get(attr.name.getText());
              if (value !== undefined) take(passed, value);
            }
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(fn.body);
    for (const [name, value] of inherited) if (value !== null) defaults.set(name, value);
    return defaults;
  };

  /** A prop's allowed values: literal unions spelled out, an open axis marked, functions and objects by kind. */
  const values = (symbol: ts.Symbol, declaration: ts.Node): string => {
    const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, declaration));
    const parts = type.isUnion() ? type.types : [type];
    const literals: string[] = [];
    let open = false;
    const other: string[] = [];
    for (const part of parts) {
      if (part.isStringLiteral()) literals.push(`\`"${part.value}"\``);
      else if (part.isNumberLiteral()) literals.push(`\`${part.value}\``);
      else if (part.flags & ts.TypeFlags.BooleanLiteral) {
        if (!other.includes("boolean")) other.push("boolean");
      } else if (part.flags & ts.TypeFlags.Intersection && (part as ts.IntersectionType).types.some((t) => t.flags & ts.TypeFlags.String)) open = true;
      else if (part.getCallSignatures().length > 0) other.push("function");
      else other.push(checker.typeToString(part, undefined, ts.TypeFormatFlags.NoTruncation).replace(/\|/g, "\\|"));
    }
    if (open && literals.length > 0) literals.push("or any a theme defines");
    // Anything beyond literals and booleans reads better as the type was written (`ReactNode`, not its expansion).
    if (other.some((o) => !["boolean", "function", "string", "number"].includes(o)) && ts.isPropertySignature(declaration) && declaration.type) {
      return `\`${declaration.type
        .getText()
        .replace(/\s*\|\s*undefined\b/g, "")
        .replace(/\s+/g, " ")}\``.replace(/\|/g, "\\|");
    }
    return [...literals, ...other].join(", ");
  };

  const components: Component[] = [];
  for (const [subpath, file] of entries) {
    const sourceFile = program.getSourceFile(file);
    const module = sourceFile && checker.getSymbolAtLocation(sourceFile);
    if (!module) continue;
    const exports = checker.getExportsOfModule(module);
    for (const exp of exports) {
      if (!exp.name.endsWith("Props")) continue;
      const component = exports.find((e) => e.name === exp.name.slice(0, -5));
      if (!component) continue;
      const fn = implementation(component);
      const defaults = fn ? defaultsFollowingProps(fn, 2) : new Map<string, string>();
      const type = checker.getDeclaredTypeOfSymbol(resolveAlias(exp));
      const props: Prop[] = [];
      for (const symbol of checker.getPropertiesOfType(type)) {
        const declarations = symbol.declarations ?? [];
        // The library's own props: skip what comes from React's HTML attribute types.
        if (declarations.some((d) => d.getSourceFile().fileName.includes("node_modules"))) continue;
        if (symbol.name === "children" || symbol.name === "className") continue;
        const tag = symbol.getJsDocTags(checker).find((t) => t.name === "default");
        props.push({
          name: symbol.name,
          symbol,
          values: values(symbol, declarations[0] ?? sourceFile),
          description: ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, " ").trim(),
          implDefault: defaults.get(symbol.name),
          tagDefault: tag ? ts.displayPartsToString(tag.text).trim() : undefined,
        });
      }
      const keyboard = resolveAlias(component)
        .getJsDocTags(checker)
        .find((t) => t.name === "keyboard");
      components.push({
        subpath,
        name: component.name,
        props,
        keyboard: keyboard && ts.displayPartsToString(keyboard.text).trim(),
        symbol: resolveAlias(component),
      });
    }
  }
  return components.sort((a, b) => a.subpath.localeCompare(b.subpath) || a.name.localeCompare(b.name));
}

/** First sentence of a description, so a table cell stays one line. */
const firstSentence = (text: string) => {
  const match = text.match(/^(.+?[.!?])(\s|$)/);
  return (match?.[1] ?? text).replace(/\|/g, "\\|");
};

function render(components: Component[]): string {
  const lines = [
    "# Components",
    "",
    "Every component's own props: what each accepts, its default, and what it's",
    "for. Inherited HTML attributes (`id`, `onClick`, `aria-*`), `children` and",
    "`className` aren't listed; every component accepts `className` and merges it",
    "last.",
    "",
    "Generated from the source by `scripts/component-reference.ts`; don't edit it",
    "by hand. Full descriptions are in each prop's doc comment, which editors show",
    "on hover.",
    "",
  ];
  let subpath = "";
  for (const c of components) {
    if (c.subpath !== subpath) {
      subpath = c.subpath;
      lines.push(`## \`@sixthshift/design-system/${subpath.slice(2)}\``, "");
    }
    lines.push(`### ${c.name}`, "");
    if (c.props.length === 0) {
      lines.push("No props of its own.", "");
      if (c.keyboard) lines.push("**Keyboard**", "", c.keyboard, "");
      continue;
    }
    lines.push("| Prop | Accepts | Default | |", "| --- | --- | --- | --- |");
    for (const p of c.props) {
      const fallback = p.tagDefault ?? p.implDefault;
      lines.push(`| \`${p.name}\` | ${p.values} | ${fallback ? `\`${fallback}\`` : "—"} | ${firstSentence(p.description)} |`);
    }
    lines.push("");
    if (c.keyboard) lines.push("**Keyboard**", "", c.keyboard, "");
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

if (import.meta.main) {
  const components = collect();
  const mismatches = components.flatMap((c) =>
    c.props
      .filter((p) => p.tagDefault !== undefined && p.implDefault !== undefined && p.tagDefault !== p.implDefault)
      .map((p) => `${c.name}.${p.name}: @default ${p.tagDefault}, but the component uses ${p.implDefault}`)
  );
  const output = render(components);
  if (process.argv.includes("--check")) {
    const current = existsSync(OUTPUT) ? readFileSync(OUTPUT, "utf8") : "";
    const problems = [...mismatches];
    if (current !== output) problems.push("docs/guide/reference/components.md is out of date: run bun run docs:components");
    if (problems.length > 0) {
      console.error(problems.join("\n"));
      process.exit(1);
    }
    console.log("component-reference: up to date, and every @default matches its component");
  } else {
    if (mismatches.length > 0) console.warn(mismatches.join("\n"));
    writeFileSync(OUTPUT, output);
    console.log(`component-reference: wrote ${components.length} components`);
  }
}
