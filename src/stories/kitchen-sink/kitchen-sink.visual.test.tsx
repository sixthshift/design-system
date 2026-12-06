/**
 * Every kitchen-sink screen, under every theme, in both modes.
 *
 * The other suites hold one theme to account: the screenshots and the story
 * a11y runs are Linen's, and check:contrast reads tokens, not pixels. This
 * one renders the composed screens under all of them and fails on three
 * things a token check cannot see:
 *
 *   - content spilling out of its card (a long label, a fixed min-width, a
 *     theme's thicker border pushing something over);
 *   - controls in one `data-align-row` that are not all one height;
 *   - a tab stop that shows nothing when it takes keyboard focus;
 *   - an error logged while rendering;
 *   - axe's colour-contrast rule on the real render: text over the actual
 *     surface it lands on, translucent layers composited.
 *
 * No screenshots: 30 baselines per change would be noise. The point is a
 * fast yes/no per theme, with the failing element named.
 */
import { render } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Page } from "./Screen";
import { SCREENS } from "./screens";

// The review themes, scoped to `data-theme-name` exactly as Storybook loads
// them (.storybook/theme-name.ts). Linen is the base stylesheet.
const files = import.meta.glob("../../../.storybook/themes/*.css", { eager: true });
const THEMES = ["linen", ...Object.keys(files).map((path) => path.replace(/^.*\/(.+)\.css$/, "$1"))];
const MODES = ["light", "dark"] as const;
const CASES = THEMES.flatMap((theme) => MODES.map((mode) => ({ theme, mode, name: `${theme} ${mode}` })));

/** Every element whose right edge passes its card's, unless a clipping or scrolling box between them contains it by design. */
function overflowing(root: HTMLElement): string[] {
  const out: string[] = [];
  for (const card of root.querySelectorAll<HTMLElement>(".card")) {
    const edge = card.getBoundingClientRect().right + 1;
    for (const element of card.querySelectorAll<HTMLElement>("*")) {
      if (element.getBoundingClientRect().right <= edge) continue;
      let clipped = false;
      for (let node = element.parentElement; node && node !== card; node = node.parentElement) {
        if (getComputedStyle(node).overflowX !== "visible") {
          clipped = true;
          break;
        }
      }
      if (clipped) continue;
      const title = card.querySelector("h1, h2, h3, h4, header")?.textContent?.trim().slice(0, 40) ?? "untitled card";
      out.push(`"${title}": <${element.tagName.toLowerCase()} class="${String(element.className).slice(0, 80)}">`);
      break; // one per card is enough to find it
    }
  }
  return out;
}

/** Each `data-align-row` whose direct children are not all one height. */
function misaligned(root: HTMLElement): { checked: number; problems: string[] } {
  const out: string[] = [];
  const rows = root.querySelectorAll<HTMLElement>("[data-align-row]");
  for (const row of rows) {
    const heights = [...row.children].map((child) => ({
      name: String(child.className).split(" ")[0] || child.tagName.toLowerCase(),
      height: Math.round(child.getBoundingClientRect().height * 2) / 2,
    }));
    if (new Set(heights.map((h) => h.height)).size > 1) {
      out.push(`row ${row.dataset.alignRow}: ${heights.map((h) => `${h.name} ${h.height}px`).join(", ")}`);
    }
  }
  return { checked: rows.length, problems: out };
}

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const LOOK = ["outline-style", "outline-width", "outline-color", "box-shadow", "background-color", "border-color"];

/** What a focus indicator could change: the element, two ancestors (focus-within) and the next sibling (peer-focus). */
function look(element: HTMLElement): string {
  const around = [element, element.parentElement, element.parentElement?.parentElement, element.nextElementSibling];
  return around.map((node) => (node ? LOOK.map((prop) => getComputedStyle(node).getPropertyValue(prop)).join("|") : "")).join("#");
}

/** Every tab stop that looks the same focused as unfocused. */
async function invisibleFocus(root: HTMLElement): Promise<{ checked: number; problems: string[] }> {
  // A real key press first, so the programmatic focus below counts as
  // keyboard focus and :focus-visible applies, as it would for Tab.
  await userEvent.keyboard("{Shift}");
  const out: string[] = [];
  let checked = 0;
  for (const element of root.querySelectorAll<HTMLElement>(TABBABLE)) {
    const box = element.getBoundingClientRect();
    if (box.width === 0 || box.height === 0 || element.closest("[aria-hidden='true'], [inert]")) continue;
    const before = look(element);
    element.focus();
    const visible = document.activeElement === element && element.matches(":focus-visible");
    const after = look(element);
    element.blur();
    if (!visible) continue; // focus went elsewhere (a roving group, a portal): not this stop's indicator to judge
    checked++;
    if (before === after) {
      const name = element.getAttribute("aria-label") ?? element.textContent?.trim().slice(0, 30) ?? "";
      out.push(`<${element.tagName.toLowerCase()} class="${String(element.className).split(" ")[0]}"> "${name}"`);
    }
  }
  return { checked, problems: out };
}

describe("kitchen sink under every theme", () => {
  beforeAll(async () => {
    await page.viewport(1280, 900);
  });

  afterEach(() => {
    document.documentElement.removeAttribute("data-theme-name");
    document.documentElement.setAttribute("data-theme", "light");
  });

  test.for(CASES)("$name", async ({ theme, mode }) => {
    if (theme === "linen") document.documentElement.removeAttribute("data-theme-name");
    else document.documentElement.setAttribute("data-theme-name", theme);
    document.documentElement.setAttribute("data-theme", mode);

    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <Page>
        {SCREENS.map((Screen) => (
          <Screen key={Screen.name} />
        ))}
      </Page>
    );
    await document.fonts.ready;

    const logged = errors.mock.calls.map((call) => String(call[0]).slice(0, 200));
    errors.mockRestore();

    const contrast = await axe.run(container, { runOnly: { type: "rule", values: ["color-contrast"] }, resultTypes: ["violations"] });
    const lowContrast = contrast.violations.flatMap((violation) =>
      violation.nodes.map((node) => `${node.target.join(" ")}: ${node.any[0]?.message ?? violation.help}`)
    );

    const alignment = misaligned(container);
    const focus = await invisibleFocus(container);
    // Floors, so a selector that stops matching fails loudly instead of
    // passing by checking nothing.
    expect(alignment.checked).toBeGreaterThanOrEqual(4);
    expect(focus.checked).toBeGreaterThanOrEqual(100);

    expect({
      overflow: overflowing(container),
      alignment: alignment.problems,
      focus: focus.problems,
      errors: logged,
      contrast: lowContrast,
    }).toEqual({ overflow: [], alignment: [], focus: [], errors: [], contrast: [] });
  });
});
