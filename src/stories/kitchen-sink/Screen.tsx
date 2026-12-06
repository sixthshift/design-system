import { Button } from "@sixthshift/design-system/button";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import type { ReactNode } from "react";

/**
 * The app frame every kitchen-sink story renders in: a page background and a
 * masthead, so a screen is judged in context rather than floating on white.
 *
 * `<main>`, not `<div>`: Card renders a `<header>` per card, and a `<header>`
 * outside main/section scope is a banner landmark. A dozen cards would mean a
 * dozen banners, and axe fails on landmark uniqueness.
 */
export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-bg-normal p-6 text-fg-normal sm:p-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Heading>Kitchen sink</Heading>
            <Muted>The library composed the way an app would compose it. Pick a theme and a mode from the toolbar.</Muted>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" intent="neutral">
              Docs
            </Button>
            <Button variant="outline" intent="neutral">
              Roll back
            </Button>
            <Button intent="brand">Deploy</Button>
          </div>
        </div>
        {children}
      </div>
    </main>
  );
}

/**
 * One screen of the app: a titled section holding a two-column grid of cards.
 * `data-kitchen-sink-screen` is what kitchen-sink.visual.test.tsx looks for.
 */
export function Screen({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section aria-label={title} data-kitchen-sink-screen={title} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <SectionTitle>{title}</SectionTitle>
        <Muted>{description}</Muted>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">{children}</div>
    </section>
  );
}
