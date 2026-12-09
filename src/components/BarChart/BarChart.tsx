import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

type Loose<T extends string> = T | (string & {});

/** The intents BarChart ships. Closed, for code that must narrow. */
export type BarChartIntentName = "neutral" | "brand" | "danger" | "success" | "warning";
/** A bar's intent: a shipped one, or one a consumer defines in CSS. */
export type BarChartIntent = Loose<BarChartIntentName>;

export type BarChartItem = {
  label: string;
  value: number;
  /** The bar's colour family. Omitted, bars take {@link DEFAULT_INTENTS} in order. */
  intent?: BarChartIntent | undefined;
};

export type BarChartProps = React.HTMLAttributes<HTMLDivElement> & {
  /** One bar per item: a label, a value, and optionally an `intent` for its colour. */
  data: BarChartItem[];
  /** Show each bar's value beside it. @default true */
  showValues?: boolean;
  /** The value a full-width bar stands for. Taken from the largest item when omitted. */
  maxValue?: number;
  /** Formats each value for display. */
  formatValue?: (value: number) => string;
  /** Height of each bar, in pixels. @default 24 */
  barHeight?: number;
};

/**
 * The categorical order for bars with no `intent`, cycled by index. Every
 * entry is an intent, so a theme recolours the defaults along with everything
 * else, and a bar that means something (an overdue count) should still say
 * so with its own `intent`.
 */
const DEFAULT_INTENTS: readonly BarChartIntentName[] = ["brand", "success", "warning", "danger", "neutral"];

/**
 * Horizontal bar chart, rendered as plain `<div>` bars rather than SVG — each
 * row is a label, a track, and a colored fill sized to the item's percentage
 * of `maxValue` (auto-detected from the data when omitted).
 *
 * Colour is per-item and named by meaning: `intent` on a `BarChartItem`
 * (`"danger"` for overdue, not `"red"`), or omit it to cycle through a
 * categorical order of intents by index. Each bar carries `data-intent` and
 * paints `--bar-chart-bar-bg` from bar-chart.recipe.css. There is no
 * chart-level accessible name — the only text exposed to assistive tech is
 * the visible label and, when `showValues` is true (the default), the
 * formatted value next to each bar.
 */
export const BarChart = React.forwardRef<HTMLDivElement, BarChartProps>(
  ({ data, showValues = true, maxValue: maxValueProp, formatValue = (v) => String(v), barHeight = 24, className, ...rest }, ref) => {
    const maxValue = maxValueProp ?? Math.max(...data.map((d) => d.value), 1);

    return (
      <div ref={ref} {...rest} className={cn("bar-chart flex flex-col gap-2", className)}>
        {data.map((item, i) => {
          // Clamp both ends: a negative value would otherwise emit an invalid
          // `width: -n%`, whose rendering is undefined.
          const percent = Math.min(Math.max((item.value / maxValue) * 100, 0), 100);
          const intent = item.intent ?? DEFAULT_INTENTS[i % DEFAULT_INTENTS.length];

          return (
            <div key={item.label} className="flex items-center gap-3">
              <span className="w-20 shrink-0 truncate text-right text-(--bar-chart-label-fg) text-sm">{item.label}</span>
              <div className="flex-1 overflow-hidden rounded-sm bg-(--bar-chart-track-bg)" style={{ height: barHeight }}>
                <div
                  data-intent={intent}
                  className="bar-chart-bar h-full rounded-sm bg-(--bar-chart-bar-bg) transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
              {showValues && <span className="w-12 shrink-0 text-right font-medium text-(--bar-chart-value-fg) text-sm">{formatValue(item.value)}</span>}
            </div>
          );
        })}
      </div>
    );
  }
);
BarChart.displayName = "BarChart";
