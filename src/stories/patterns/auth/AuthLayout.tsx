import { Button } from "@sixthshift/design-system/button";
import { cn } from "@sixthshift/design-system/utils";
import type { ReactNode } from "react";

/**
 * The product mark: a square and the name. Swap for your logo. `onBrand` for
 * the brand panel, where a brand-coloured mark would vanish into its ground:
 * it takes the panel's text colour instead.
 */
export function Brand({ className, onBrand = false }: { className?: string; onBrand?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2 font-semibold text-base", className)}>
      <span aria-hidden="true" className={cn("size-7 rounded-md", onBrand ? "bg-current" : "bg-bg-brand")} />
      Acme Cloud
    </span>
  );
}

/**
 * Centred: the form alone, on a quiet page. The default for every auth step
 * after the first, and for products whose sign-in should stay out of the way.
 */
export function CentredAuth({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-bg-subtle p-6 text-fg-normal">
      <Brand />
      <div className="w-full max-w-sm rounded-xl border border-border-normal bg-bg-surface p-6 shadow-sm sm:p-8">{children}</div>
    </main>
  );
}

/**
 * Split: a brand panel beside the form. The one place in an app where the
 * brand colour can fill half a screen, so it is where a theme shows most.
 * The panel drops away on phones, leaving the form.
 */
export function SplitAuth({ children, panel }: { children: ReactNode; panel: ReactNode }) {
  return (
    <main className="grid min-h-screen not-narrow:grid-cols-2 bg-bg-normal text-fg-normal">
      <section aria-label="About Acme Cloud" className="flex narrow:hidden flex-col justify-between bg-bg-brand p-10 text-fg-on-brand">
        <Brand onBrand />
        {panel}
      </section>
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <Brand className="not-narrow:hidden" />
          {children}
        </div>
      </div>
    </main>
  );
}

/** A link styled as text, for "Forgot password?" and "Sign up". */
export const TextLink = ({ href, children }: { href: string; children: string }) => (
  <Button asChild inline intent="brand">
    <a href={href}>{children}</a>
  </Button>
);
