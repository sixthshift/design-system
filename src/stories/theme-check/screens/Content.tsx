import { Accordion, AccordionItem } from "@sixthshift/design-system/accordion";
import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { Code } from "@sixthshift/design-system/code";
import { Display } from "@sixthshift/design-system/display";
import { Emphasis } from "@sixthshift/design-system/emphasis";
import { Heading } from "@sixthshift/design-system/heading";
import { Label } from "@sixthshift/design-system/label";
import { Lead } from "@sixthshift/design-system/lead";
import { Markdown } from "@sixthshift/design-system/markdown";
import { Muted } from "@sixthshift/design-system/muted";
import { Separator } from "@sixthshift/design-system/separator";
import { Subtitle } from "@sixthshift/design-system/subtitle";
import { TextInput } from "@sixthshift/design-system/text-input";
import { releaseNotes } from "../fixtures";
import { Screen } from "../Screen";

export function ContentScreen() {
  return (
    <Screen title="Content" description="An article through the typography ramp and Markdown, and the three card treatments.">
      {/* Article: the typography ramp, and Markdown in the reading font */}
      <Card title="Article" className="lg:col-span-2">
        <article className="flex max-w-prose flex-col gap-3">
          <Caption>Engineering · 4 min read</Caption>
          <Display>Shipping without fear</Display>
          <Lead>How automatic rollbacks changed the way the team deploys.</Lead>
          <Subtitle>By Mei Tanaka</Subtitle>
          <Separator />
          <Markdown>{releaseNotes}</Markdown>
          <Body className="m-0">
            Run <Code>deploy --dry-run</Code> to preview. <Emphasis>Nothing ships</Emphasis> until checks pass.
          </Body>
          <Label htmlFor="article-feedback">Was this helpful?</Label>
          <TextInput id="article-feedback" placeholder="Tell us more" />
        </article>
      </Card>
      {/* Surfaces: the three card treatments side by side */}
      <Card title="Questions">
        <Accordion exclusive>
          <AccordionItem title="How do I roll back a deploy?" defaultOpen>
            Open the deployment and choose Roll back. Traffic moves to the previous build within a minute.
          </AccordionItem>
          <AccordionItem title="Who can approve production deploys?">Owners and admins, plus anyone an owner adds to the approvers list.</AccordionItem>
          <AccordionItem title="Are preview environments billed?">Previews are free for the first 100 build minutes each month.</AccordionItem>
        </Accordion>
      </Card>

      <Card title="Cards">
        <div className="grid grid-cols-2 gap-3">
          <Card size="sm">
            <Muted>Flat</Muted>
            <Heading as="h3" className="text-2xl">
              1,284
            </Heading>
            <Muted>visits today</Muted>
          </Card>
          <Card size="sm" variant="elevated">
            <Muted>Elevated</Muted>
            <Heading as="h3" className="text-2xl">
              98.9%
            </Heading>
            <Muted>uptime</Muted>
          </Card>
          <Card size="sm" variant="placeholder" className="col-span-2">
            <div className="flex flex-col items-center gap-2 py-2 text-center">
              <Muted>No widgets yet. Placeholder for an empty slot.</Muted>
              <Button size="sm" variant="outline" intent="neutral">
                Add widget
              </Button>
            </div>
          </Card>
        </div>
      </Card>
    </Screen>
  );
}
