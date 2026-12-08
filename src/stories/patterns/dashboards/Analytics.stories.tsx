import { BarChart } from "@sixthshift/design-system/bar-chart";
import { Card } from "@sixthshift/design-system/card";
import { DateRangePicker } from "@sixthshift/design-system/date-range-picker";
import { Heading } from "@sixthshift/design-system/heading";
import { LineChart } from "@sixthshift/design-system/line-chart";
import { Muted } from "@sixthshift/design-system/muted";
import { Tabs } from "@sixthshift/design-system/tabs";
import type { Meta, StoryObj } from "@storybook/react";
import { AppFrame } from "../AppFrame";
import { StatTile } from "./StatTile";

const meta = {
  title: "Patterns/Dashboards/Analytics",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const visitors = [1200, 1380, 1290, 1510, 1640, 980, 870];
const signups = [42, 51, 47, 60, 66, 31, 28];

/**
 * **Use for** studying a trend over time: traffic, revenue, usage. People
 * come here with a question, so the page puts the controls for asking it
 * first.
 *
 * - **The time range first**, top right, applying to everything below.
 * - **Headline numbers, then the chart** that explains them, then the
 *   breakdown (top pages, top sources).
 * - **One chart per question.** Tabs switch which measure the chart shows,
 *   rather than stacking five charts.
 */
export const Analytics: StoryObj = {
  name: "Analytics",
  render: () => (
    <AppFrame current="dashboard">
      <div className="flex max-w-6xl flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Heading>Analytics</Heading>
            <Muted>acme-website</Muted>
          </div>
          <div className="w-72">
            <DateRangePicker aria-label="Date range" defaultValue={{ from: "2026-11-30", to: "2026-12-06" }} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatTile label="Visitors" value="8,870" change="+12%" good trend={visitors} />
          <StatTile label="Sign-ups" value="325" change="+8%" good trend={signups} />
          <StatTile label="Bounce rate" value="41%" change="+3 pts" good={false} trend={[38, 39, 38, 40, 41, 42, 41]} />
        </div>
        <Card>
          <Tabs
            defaultValue="visitors"
            items={[
              {
                value: "visitors",
                label: "Visitors",
                content: (
                  <LineChart
                    height={220}
                    showGrid
                    showAxes
                    fillArea
                    series={[{ name: "Visitors", intent: "brand", data: DAYS.map((label, i) => ({ label, value: visitors[i] ?? 0 })) }]}
                  />
                ),
              },
              {
                value: "signups",
                label: "Sign-ups",
                content: (
                  <LineChart
                    height={220}
                    showGrid
                    showAxes
                    fillArea
                    series={[{ name: "Sign-ups", intent: "success", data: DAYS.map((label, i) => ({ label, value: signups[i] ?? 0 })) }]}
                  />
                ),
              },
            ]}
          >
            <div className="flex flex-col gap-4">
              <Tabs.List />
              <Tabs.Panels />
            </div>
          </Tabs>
        </Card>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Top pages">
            <BarChart
              showValues
              data={[
                { label: "/", value: 3820, intent: "brand" },
                { label: "/pricing", value: 1960, intent: "brand" },
                { label: "/docs", value: 1410, intent: "brand" },
                { label: "/blog/launch", value: 880, intent: "brand" },
              ]}
            />
          </Card>
          <Card title="Top sources">
            <BarChart
              showValues
              data={[
                { label: "Search", value: 4100, intent: "neutral" },
                { label: "Direct", value: 2300, intent: "neutral" },
                { label: "Newsletter", value: 1250, intent: "neutral" },
                { label: "Social", value: 1220, intent: "neutral" },
              ]}
            />
          </Card>
        </div>
      </div>
    </AppFrame>
  ),
};
