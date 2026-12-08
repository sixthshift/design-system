import { Accordion, AccordionItem } from "@sixthshift/design-system/accordion";
import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { Heading } from "@sixthshift/design-system/heading";
import { Lead } from "@sixthshift/design-system/lead";
import { Muted } from "@sixthshift/design-system/muted";
import { SearchInput } from "@sixthshift/design-system/search-input";
import type { Meta, StoryObj } from "@storybook/react";
import { ChevronRight, CreditCard, MessageCircle, Plug, Rocket, ShieldCheck, Sparkles, Users } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Brand } from "../auth/AuthLayout";

const meta = {
  title: "Patterns/Knowledge base/Help centre",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const TOPICS = [
  { id: "getting-started", name: "Getting started", count: 8, icon: <Sparkles /> },
  { id: "deploys", name: "Deploys", count: 14, icon: <Rocket /> },
  { id: "integrations", name: "Integrations", count: 9, icon: <Plug /> },
  { id: "team", name: "Team and access", count: 6, icon: <Users /> },
  { id: "billing", name: "Billing", count: 7, icon: <CreditCard /> },
  { id: "security", name: "Security", count: 5, icon: <ShieldCheck /> },
];

const POPULAR = ["Add a custom domain", "Why did my deploy fail?", "Change your plan", "Invite people to your workspace"];

const FAQ = [
  { q: "Can I change plans at any time?", a: "Yes. Upgrades start straight away and we charge the difference; downgrades start at your next invoice." },
  { q: "Where is my data stored?", a: "In the region you chose when you created the project. You can move it from the project's settings." },
  { q: "What happens to my data if I cancel?", a: "We keep it for 30 days in case you come back, then delete it for good." },
];

/**
 * **Use for** a public help centre: read by customers, often signed out,
 * usually arriving from a search engine with a problem. It's a knowledge base
 * whose readers never write in it, so there are no spaces, authors or edit
 * buttons, and a person is never far away.
 *
 * - **The product's brand and "Help centre" in the frame**, with Contact
 *   support on every page.
 * - **Search first**, then topics, then the handful of articles most people
 *   need.
 * - **An FAQ for answers of a sentence or two.** Anything with steps is an
 *   article.
 * - **It ends with a person**, where browsing has run out.
 */
export const HelpCentre: StoryObj = {
  name: "Help centre",
  render: () => {
    const [query, setQuery] = useState("");
    return (
      <div className="flex min-h-screen flex-col bg-bg-normal text-fg-normal">
        <header className="flex h-14 items-center gap-3 border-border-normal border-b bg-bg-surface px-4 sm:px-6">
          <a href="#help" className="focus-visible:focus-ring flex items-center gap-3 rounded-md">
            <Brand />
            <span className="narrow:hidden text-fg-subtle text-sm">Help centre</span>
          </a>
          <Button asChild variant="ghost" intent="neutral" size="sm" className="ms-auto">
            <a href="#contact">
              <MessageCircle aria-hidden />
              Contact support
            </a>
          </Button>
        </header>
        <main className="flex-1">
          <section className="flex flex-col items-center gap-4 bg-bg-subtle px-4 py-12 text-center sm:py-16">
            <Heading as="h1">How can we help?</Heading>
            <Lead>Search our guides, or browse by topic.</Lead>
            <SearchInput
              size="lg"
              className="w-full max-w-xl"
              aria-label="Search the help centre"
              placeholder="Describe your problem…"
              value={query}
              onValueChange={setQuery}
            />
          </section>

          <div className="mx-auto flex max-w-5xl flex-col gap-12 px-4 py-12 sm:px-10">
            <section aria-labelledby="topics" className="flex flex-col gap-4">
              <Heading as="h2" id="topics" className="text-xl">
                Browse by topic
              </Heading>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {TOPICS.map((topic) => (
                  <li key={topic.id}>
                    <a
                      href={`#${topic.id}`}
                      className="focus-visible:focus-ring flex items-center gap-3 rounded-lg border border-border-normal bg-bg-surface p-4 transition-colors hover:bg-bg-subtle-hovered"
                    >
                      <span aria-hidden className="text-fg-subtle [&_svg]:size-5">
                        {topic.icon}
                      </span>
                      <span className="flex flex-col">
                        <span className="font-medium">{topic.name}</span>
                        <span className="text-fg-subtle text-xs">{topic.count} articles</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <div className="grid gap-12 md:grid-cols-2">
              <section aria-labelledby="popular" className="flex flex-col gap-4">
                <Heading as="h2" id="popular" className="text-xl">
                  Popular articles
                </Heading>
                <ul className="flex flex-col divide-y divide-border-normal">
                  {POPULAR.map((title) => (
                    <li key={title}>
                      <a href="#article" className="focus-visible:focus-ring flex items-center justify-between gap-4 rounded-sm py-3 text-sm hover:underline">
                        {title}
                        <ChevronRight aria-hidden className="size-4 shrink-0 text-fg-subtle rtl:rotate-180" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="faq" className="flex flex-col gap-4">
                <Heading as="h2" id="faq" className="text-xl">
                  Common questions
                </Heading>
                <Accordion>
                  {FAQ.map(({ q, a }) => (
                    <AccordionItem key={q} title={q}>
                      <Body>{a}</Body>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            </div>

            <section className="flex flex-col items-center gap-3 rounded-lg border border-border-normal p-8 text-center">
              <Heading as="h2" className="text-xl">
                Still stuck?
              </Heading>
              <Muted>Our support team answers within a working day.</Muted>
              <Button asChild intent="brand">
                <a href="#contact">Contact support</a>
              </Button>
            </section>
          </div>
        </main>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Where is my data stored?"));
    await expect(await canvas.findByText(/In the region you chose/)).toBeVisible();
  },
};
