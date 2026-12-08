import { Avatar } from "@sixthshift/design-system/avatar";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import type { Meta, StoryObj } from "@storybook/react";
import { Plus, Rocket, UserPlus } from "lucide-react";
import { AppFrame } from "../AppFrame";
import { ACTIVITY } from "../records/fixtures";
import { StatTile } from "./StatTile";

const meta = {
  title: "Patterns/Dashboards/Overview",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** the home page: what's happening, and where to go next. Read in
 * a few seconds, not studied.
 *
 * - **Three or four numbers** that matter, each with its change and trend.
 *   More than four and none of them stand out.
 * - **Recent activity**, newest first, so the page answers "what happened
 *   since I last looked".
 * - **Shortcuts** to the two or three things people do from here.
 */
export const Overview: StoryObj = {
  name: "Overview",
  render: () => (
    <AppFrame current="dashboard">
      <div className="flex max-w-6xl flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Heading>Good morning, Mei</Heading>
            <Muted>Here's the last 7 days.</Muted>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" intent="neutral">
              <UserPlus />
              Invite
            </Button>
            <Button intent="brand">
              <Plus />
              New project
            </Button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile label="Deploys" value="142" change="+18%" good trend={[8, 12, 10, 15, 14, 19, 22]} />
          <StatTile label="Success rate" value="98.6%" change="+0.4 pts" good trend={[97, 97.5, 98, 97.8, 98.2, 98.5, 98.6]} />
          <StatTile label="Build time" value="41 s" change="−6 s" good trend={[52, 50, 47, 46, 44, 42, 41]} />
          <StatTile label="Errors" value="23" change="+9" good={false} trend={[10, 12, 9, 14, 18, 20, 23]} />
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Card title="Recent activity">
            <ul className="flex flex-col">
              {ACTIVITY.map((item) => (
                <li key={item.what} className="flex items-center gap-3 border-border-subtle border-b py-3 last:border-b-0">
                  <Avatar name={item.who} size="sm" aria-hidden />
                  <span className="flex-1 text-sm">
                    <span className="font-medium">{item.who}</span> {item.what}
                  </span>
                  <Muted className="text-xs">{item.when}</Muted>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Shortcuts">
            <div className="flex flex-col gap-2">
              <Button variant="outline" intent="neutral" className="justify-start">
                <Rocket />
                Deploy acme-website
              </Button>
              <Button variant="outline" intent="neutral" className="justify-start">
                <UserPlus />
                Invite a teammate
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </AppFrame>
  ),
};
