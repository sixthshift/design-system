/**
 * The checks theme-check.visual.test.tsx and patterns.visual.test.tsx run
 * on a rendered page, under every theme: things a token check cannot see.
 * Each returns the offending elements, named, so a failure says where to look.
 */
import { userEvent } from "vitest/browser";

/** Every element whose right edge passes its card's, unless a clipping or scrolling box between them contains it by design. */
export function overflowing(root: HTMLElement): string[] {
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

/**
 * Elements that run off the right of the screen, so the page scrolls sideways.
 * The innermost ones are named (the culprit, not every wrapper around it), and
 * anything inside a box that clips or scrolls is left out: a wide table in a
 * scrolling container is fine.
 */
export function pageOverflow(root: HTMLElement): string[] {
  const edge = window.innerWidth + 1;
  const clippedWithin = (element: HTMLElement) => {
    for (let node = element.parentElement; node && node !== root; node = node.parentElement) {
      if (getComputedStyle(node).overflowX !== "visible") return true;
    }
    return false;
  };
  const wide = [...root.querySelectorAll<HTMLElement>("*")].filter((element) => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.right > edge && !clippedWithin(element);
  });
  return wide
    .filter((element) => !wide.some((other) => other !== element && element.contains(other)))
    .slice(0, 5)
    .map((element) => {
      const text = element.textContent?.trim().slice(0, 30) ?? "";
      return `<${element.tagName.toLowerCase()} class="${String(element.className).slice(0, 80)}"> "${text}" ends at ${Math.round(element.getBoundingClientRect().right)}px`;
    });
}

/** Each `data-align-row` whose direct children are not all one height. */
export function misaligned(root: HTMLElement): { checked: number; problems: string[] } {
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
export async function invisibleFocus(root: HTMLElement): Promise<{ checked: number; problems: string[] }> {
  // A real key press first, so the programmatic focus below counts as
  // keyboard focus and :focus-visible applies, as it would for Tab.
  await userEvent.keyboard("{Shift}");
  const out: string[] = [];
  let checked = 0;
  for (const element of root.querySelectorAll<HTMLElement>(TABBABLE)) {
    const box = element.getBoundingClientRect();
    if (box.width === 0 || box.height === 0 || element.closest("[aria-hidden='true'], [inert]")) continue;
    // A dialog focuses its first control on open; measured as it stands, that
    // control's "before" would already be its focused look.
    if (document.activeElement === element) element.blur();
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
