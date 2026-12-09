import { Tooltip, TooltipBody, TooltipTrigger } from "@sixthshift/design-system/tooltip";
import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";

export type LineChartDataPoint = {
  label: string;
  value: number;
};

type Loose<T extends string> = T | (string & {});

/** The intents LineChart ships. Closed, for code that must narrow. */
export type LineChartIntentName = "neutral" | "brand" | "danger" | "success" | "warning";
/** A series' intent: a shipped one, or one a consumer defines in CSS. */
export type LineChartIntent = Loose<LineChartIntentName>;

export type LineChartSeries = {
  data: LineChartDataPoint[];
  name?: string;
  /** The series' colour family. Omitted, series take {@link SERIES_INTENTS} in order. */
  intent?: LineChartIntent | undefined;
};

export type Interpolation = "linear" | "monotone" | "stepBefore" | "stepAfter";

export type LineChartProps = React.HTMLAttributes<HTMLDivElement> & {
  /** One line per series, each a list of labelled points and optionally an `intent` for its colour. */
  series: LineChartSeries[];
  /** Height of the chart, in pixels. The width fills its container. @default 200 */
  height?: number;
  /** Draw horizontal grid lines at each tick. @default true */
  showGrid?: boolean;
  /** Draw the axes and their tick values. @default true */
  showAxes?: boolean;
  /** Draw a dot at each point. @default true */
  showDots?: boolean;
  /** Show each point's label along the bottom. @default true */
  showLabels?: boolean;
  /** Show each point's value above it. @default false */
  showValues?: boolean;
  /** How points are joined: `monotone` curves, or straight segments. @default "monotone" */
  interpolation?: Interpolation;
  /** Fill the area under each line. @default false */
  fillArea?: boolean;
  /** Bottom of the y-axis. Computed from the data when omitted. */
  yMin?: number;
  /** Top of the y-axis. Computed from the data when omitted. */
  yMax?: number;
  /** How many ticks the y-axis aims for. @default 4 */
  yTicks?: number;
  /** Show a tooltip for the point under the pointer. @default false */
  showTooltip?: boolean;
  /** Formats a point for its tooltip. */
  formatTooltip?: (point: LineChartDataPoint, seriesName?: string) => string;
  /** Formats values on the axis and above points. */
  formatValue?: (value: number) => string;
};

/**
 * The categorical order for series with no `intent`, cycled by index — the
 * same order as BarChart's, duplicated rather than imported. Every entry is an
 * intent, so a theme recolours the defaults along with everything else.
 */
const SERIES_INTENTS: readonly LineChartIntentName[] = ["brand", "success", "warning", "danger", "neutral"];

const PADDING = { top: 12, right: 16, bottom: 32, left: 48 };
const PADDING_NO_AXES = { top: 8, right: 8, bottom: 8, left: 8 };

function niceScale(min: number, max: number, ticks: number) {
  // Defensive: a non-finite bound would make every derived tick NaN.
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { min: 0, max: 1, step: 1 / ticks };
  }
  if (min === max) {
    const pad = min === 0 ? 1 : Math.abs(min) * 0.1;
    return { min: min - pad, max: max + pad, step: (pad * 2) / ticks };
  }
  const range = max - min;
  const roughStep = range / ticks;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const residual = roughStep / magnitude;
  const niceStep = residual <= 1.5 ? magnitude : residual <= 3 ? 2 * magnitude : residual <= 7 ? 5 * magnitude : 10 * magnitude;
  const niceMin = Math.floor(min / niceStep) * niceStep;
  const niceMax = Math.ceil(max / niceStep) * niceStep;
  return { min: niceMin, max: niceMax, step: niceStep };
}

function buildPath(points: { x: number; y: number }[], interpolation: Interpolation): string {
  if (points.length === 0) return "";
  const parts = [`M ${points[0]!.x} ${points[0]!.y}`];

  switch (interpolation) {
    case "monotone":
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1]!;
        const curr = points[i]!;
        const cpx = (prev.x + curr.x) / 2;
        parts.push(`C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`);
      }
      break;
    case "stepAfter":
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1]!;
        const curr = points[i]!;
        parts.push(`L ${curr.x} ${prev.y}`);
        parts.push(`L ${curr.x} ${curr.y}`);
      }
      break;
    case "stepBefore":
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1]!;
        const curr = points[i]!;
        parts.push(`L ${prev.x} ${curr.y}`);
        parts.push(`L ${curr.x} ${curr.y}`);
      }
      break;
    default:
      for (let i = 1; i < points.length; i++) {
        parts.push(`L ${points[i]!.x} ${points[i]!.y}`);
      }
      break;
  }

  return parts.join(" ");
}

/**
 * Multi-series line chart, rendered as a single responsive SVG (a `viewBox`,
 * no fixed pixel size) with one `<path>` per series, plus optional grid
 * lines, axes, dots, and per-point value labels.
 *
 * Colour is per-series and named by meaning: `intent` on a `LineChartSeries`,
 * or omit it to cycle through the same categorical order of intents
 * `BarChart` uses. Each series' `<g>` carries `data-intent` and paints its
 * line, dots and area with `--line-chart-series-fg` from
 * line-chart.recipe.css. The y-axis scale is
 * computed from the data into "nice" round ticks unless `yMin`/`yMax`/
 * `yTicks` override it.
 *
 * The chart has a single static accessible name — `<title>Line
 * chart</title>` behind `role="img"` — regardless of what's plotted; it does
 * not describe the series or values. `showTooltip` overlays a `Tooltip` at
 * each data point, but the trigger is a plain, unfocusable `<span>`, so it
 * only responds to mouse hover, not keyboard.
 */
export const LineChart = React.forwardRef<HTMLDivElement, LineChartProps>(
  (
    {
      series,
      height = 200,
      showGrid = true,
      showAxes = true,
      showDots = true,
      showLabels = true,
      showValues = false,
      interpolation = "monotone",
      fillArea = false,
      yMin: yMinProp,
      yMax: yMaxProp,
      yTicks = 4,
      showTooltip = false,
      formatTooltip,
      formatValue = (v) => String(v),
      className,
      ...rest
    }: LineChartProps,
    ref
  ) => {
    const allValues = series.flatMap((s) => s.data.map((d) => d.value));
    // Math.min() of an empty list is Infinity, which propagates NaN through the
    // whole scale. Fall back to a plain 0-1 axis when there is no data.
    const rawMin = yMinProp ?? (allValues.length > 0 ? Math.min(...allValues) : 0);
    const rawMax = yMaxProp ?? (allValues.length > 0 ? Math.max(...allValues) : 1);
    const scale = niceScale(rawMin, rawMax, yTicks);

    const labelSet = new Set<string>();
    for (const s of series) {
      for (const d of s.data) {
        labelSet.add(d.label);
      }
    }
    const labels = [...labelSet];
    const labelCount = labels.length;
    const labelIndex = new Map(labels.map((l, i) => [l, i]));

    const padding = showAxes ? PADDING : PADDING_NO_AXES;
    const viewWidth = 600;
    const chartW = viewWidth - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const xStep = labelCount > 1 ? chartW / (labelCount - 1) : 0;

    function toX(i: number) {
      return padding.left + i * xStep;
    }

    function toY(v: number) {
      const ratio = (v - scale.min) / (scale.max - scale.min);
      return padding.top + chartH - ratio * chartH;
    }

    const yTickValues: number[] = [];
    for (let v = scale.min; v <= scale.max + scale.step * 0.01; v += scale.step) {
      yTickValues.push(Math.round(v * 1e6) / 1e6);
    }

    function tooltipText(point: LineChartDataPoint, seriesName?: string) {
      if (formatTooltip) return formatTooltip(point, seriesName);
      const prefix = seriesName ? `${seriesName}: ` : `${point.label}: `;
      return `${prefix}${formatValue(point.value)}`;
    }

    return (
      <div ref={ref} {...rest} className={cn("line-chart relative w-full", className)}>
        <svg viewBox={`0 0 ${viewWidth} ${height}`} className="w-full" preserveAspectRatio="xMidYMid meet" role="img">
          <title>Line chart</title>
          {showGrid &&
            yTickValues.map((v) => (
              <line
                key={`grid-${v}`}
                x1={padding.left}
                y1={toY(v)}
                x2={viewWidth - padding.right}
                y2={toY(v)}
                className="stroke-(--line-chart-grid-border)"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
            ))}

          {showAxes && (
            <>
              <line
                x1={padding.left}
                y1={padding.top}
                x2={padding.left}
                y2={padding.top + chartH}
                className="stroke-(--line-chart-axis-border)"
                strokeWidth={1}
              />
              <line
                x1={padding.left}
                y1={padding.top + chartH}
                x2={viewWidth - padding.right}
                y2={padding.top + chartH}
                className="stroke-(--line-chart-axis-border)"
                strokeWidth={1}
              />
              {yTickValues.map((v) => (
                <text
                  key={`ytick-${v}`}
                  x={padding.left - 8}
                  y={toY(v)}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-(--line-chart-label-fg)"
                  fontSize={11}
                >
                  {formatValue(v)}
                </text>
              ))}
            </>
          )}

          {showLabels &&
            labels.map((label, i) => (
              <text key={`xlabel-${label}`} x={toX(i)} y={height - 4} textAnchor="middle" className="fill-(--line-chart-label-fg)" fontSize={11}>
                {label}
              </text>
            ))}

          {series.map((s, si) => {
            const intent = s.intent ?? SERIES_INTENTS[si % SERIES_INTENTS.length];
            const points = s.data.map((d) => ({ x: toX(labelIndex.get(d.label)!), y: toY(d.value) }));
            const path = buildPath(points, interpolation);

            return (
              <g key={s.name ?? si} data-intent={intent} className="line-chart-series">
                {fillArea && path && (
                  <path
                    d={`${path} L ${points[points.length - 1]!.x} ${padding.top + chartH} L ${points[0]!.x} ${padding.top + chartH} Z`}
                    className="fill-(--line-chart-series-fg)"
                    opacity={0.1}
                  />
                )}
                {path && <path d={path} fill="none" className="stroke-(--line-chart-series-fg)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
                {showDots &&
                  points.map((p, pi) => <circle key={`dot-${s.data[pi]!.label}`} cx={p.x} cy={p.y} r={3} className="fill-(--line-chart-series-fg)" />)}
                {showValues &&
                  points.map((p, vi) => (
                    <text
                      key={`val-${s.data[vi]!.label}`}
                      x={p.x}
                      y={p.y - 10}
                      textAnchor="middle"
                      className="fill-(--line-chart-value-fg)"
                      fontSize={10}
                      fontWeight={600}
                    >
                      {formatValue(s.data[vi]!.value)}
                    </text>
                  ))}
              </g>
            );
          })}
        </svg>

        {showTooltip &&
          series.map((s, si) =>
            s.data.map((d) => {
              const xPct = (toX(labelIndex.get(d.label)!) / viewWidth) * 100;
              const yPct = (toY(d.value) / height) * 100;

              return (
                <Tooltip key={`tip-${s.name ?? si}-${d.label}`} delayShow={0}>
                  <TooltipTrigger asChild>
                    <span className="absolute block -translate-x-1/2 -translate-y-1/2" style={{ left: `${xPct}%`, top: `${yPct}%`, width: 16, height: 16 }} />
                  </TooltipTrigger>
                  <TooltipBody>{tooltipText(d, s.name)}</TooltipBody>
                </Tooltip>
              );
            })
          )}
      </div>
    );
  }
);
LineChart.displayName = "LineChart";
