/**
 * Warnings for combinations the types allow but that are always wrong. They
 * print in development only, once per message, and never change behaviour.
 *
 * No hooks, so a server-rendered component can call them during render.
 */

declare const process: undefined | { env?: { NODE_ENV?: string } };

const warned = new Set<string>();

function warnOnce(message: string) {
  if (typeof process === "undefined" || process.env?.NODE_ENV === "production") return;
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

/** True when `children` holds text a screen reader would read as the name. */
function hasText(children: unknown): boolean {
  if (typeof children === "string") return children.trim().length > 0;
  if (typeof children === "number") return true;
  if (Array.isArray(children)) return children.some(hasText);
  if (children && typeof children === "object" && "props" in children) {
    const props = (children as { props?: { children?: unknown; "aria-hidden"?: unknown } }).props;
    if (props?.["aria-hidden"] === true || props?.["aria-hidden"] === "true") return false;
    return hasText(props?.children);
  }
  return false;
}

type Named = { "aria-label"?: string | undefined; "aria-labelledby"?: string | undefined; title?: string | undefined; children?: unknown };

/** An icon-only control with no accessible name is announced as just "button". */
export function warnIfUnnamed(component: string, props: Named) {
  if (props["aria-label"] || props["aria-labelledby"] || props.title || hasText(props.children)) return;
  // With `asChild`, the name can be on the child element itself.
  const child = props.children && typeof props.children === "object" && "props" in props.children ? (props.children as { props: Named }).props : undefined;
  if (child?.["aria-label"] || child?.["aria-labelledby"] || child?.title) return;
  warnOnce(`${component}: iconOnly with no accessible name. Pass aria-label, so a screen reader can say what it does.`);
}
