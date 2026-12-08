import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Skeleton } from "@sixthshift/design-system/skeleton";
import type { Meta, StoryObj } from "@storybook/react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/List and detail/Loading",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** the first load of a list. docs/guide/situations/states.md: placeholder blocks
 * shaped like the content, not a spinner in the middle of nothing.
 *
 * - **The real page frame stays**: the title, and anything that doesn't
 *   depend on the data.
 * - **Skeleton rows the shape of real rows**, about as many as will fit,
 *   so nothing jumps when the data lands.
 * - **Mark the region busy** for screen readers; the skeletons themselves
 *   are hidden from them.
 */
export const Loading: StoryObj = {
  name: "Loading",
  render: () => (
    <AppFrame current="projects">
      <div className="flex max-w-6xl flex-col gap-6">
        <Heading>Projects</Heading>
        <Card>
          <section aria-busy="true" aria-label="Projects, loading" className="flex flex-col">
            <div className="flex gap-2 pb-4">
              <Skeleton className="h-9 w-64" />
              <Skeleton className="h-9 w-40" />
            </div>
            {Array.from({ length: 8 }, (_, row) => (
              <div key={row} className="flex items-center gap-4 border-border-subtle border-b py-3 last:border-b-0">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-5 w-14 rounded-md" />
                <Skeleton circle className="size-6" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="ms-auto h-4 w-16" />
              </div>
            ))}
          </section>
        </Card>
      </div>
    </AppFrame>
  ),
};
