import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { ProgressBar } from "@sixthshift/design-system/progress-bar";
import { cn } from "@sixthshift/design-system/utils";
import type { Meta, StoryObj } from "@storybook/react";
import { Check, Circle } from "lucide-react";
import { useState } from "react";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Onboarding/Checklist",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const TASKS = [
  { id: "account", label: "Create your account", detail: "Done when you signed up." },
  { id: "deploy", label: "Deploy your first project", detail: "Import a repository and we'll build it." },
  { id: "domain", label: "Add a custom domain", detail: "Point your domain at Acme Cloud." },
  { id: "invite", label: "Invite a teammate", detail: "Review each other's previews." },
];

/**
 * **Use when** setup is a few independent jobs people do in any order, over
 * days, inside the real product. A card on the dashboard rather than a
 * screen they must finish first.
 *
 * - **Progress at the top** ("2 of 4"), so the end is in sight.
 * - **Done items stay**, ticked and quieter, as proof of progress.
 * - **One action per open item**, the next one first.
 * - **Dismissible** once it's no longer useful; it shouldn't live forever.
 */
export const Checklist: StoryObj = {
  name: "Checklist",
  render: () => {
    const [done, setDone] = useState<Set<string>>(new Set(["account", "deploy"]));
    const [dismissed, setDismissed] = useState(false);
    return (
      <AppFrame current="dashboard">
        <div className="flex max-w-3xl flex-col gap-6">
          <Heading>Welcome, Mei</Heading>
          {dismissed ? (
            <Muted>Setup checklist hidden.</Muted>
          ) : (
            <Card
              title="Get set up"
              headerAction={
                <Button size="sm" variant="ghost" intent="neutral" onClick={() => setDismissed(true)}>
                  Dismiss
                </Button>
              }
            >
              <div className="flex flex-col gap-4">
                <ProgressBar label={`${done.size} of ${TASKS.length} done`} completed={done.size} total={TASKS.length} />
                <ul className="flex flex-col">
                  {TASKS.map((task) => {
                    const complete = done.has(task.id);
                    return (
                      <li key={task.id} className="flex items-center gap-3 border-border-subtle border-b py-3 last:border-b-0">
                        {complete ? (
                          <Check aria-label="Done" className="size-5 shrink-0 text-fg-success" />
                        ) : (
                          <Circle aria-label="To do" className="size-5 shrink-0 text-fg-subtle" />
                        )}
                        <div className={cn("flex flex-1 flex-col", complete && "text-fg-subtle")}>
                          <span className={cn("text-sm", !complete && "font-medium")}>{task.label}</span>
                          <Muted className="text-xs">{task.detail}</Muted>
                        </div>
                        {!complete && (
                          <Button size="sm" variant="outline" intent="neutral" onClick={() => setDone(new Set([...done, task.id]))}>
                            Start
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Card>
          )}
        </div>
      </AppFrame>
    );
  },
};
