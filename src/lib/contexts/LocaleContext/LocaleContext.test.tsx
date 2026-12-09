/// <reference types="@testing-library/jest-dom" />

import { render, renderHook, screen } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { describe, expect, it } from "vitest";
import { CalendarView } from "../../../components/Calendar/CalendarView";
import { DatePicker } from "../../../components/DatePicker/DatePicker";
import { TimePicker } from "../../../components/TimePicker/TimePicker";
import { Temporal } from "../../../date-time";
import { LocaleProvider, useLocale } from "./LocaleContext";

const FEB_2024 = Temporal.PlainDate.from("2024-02-01");

const inLocale =
  (locale: string) =>
  ({ children }: PropsWithChildren) => <LocaleProvider locale={locale}>{children}</LocaleProvider>;

function dayHeadings(): string[] {
  return screen.getAllByRole("columnheader").map((th) => th.textContent ?? "");
}

function calendar(props: { weekStartsOn?: 0 | 1 } = {}) {
  return <CalendarView mode="single" value={undefined} onValueChange={() => {}} month={FEB_2024} onMonthChange={() => {}} {...props} />;
}

/** Whether `a` comes before `b` in the document. */
function precedes(a: HTMLElement, b: HTMLElement): boolean {
  return Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
}

describe("useLocale", () => {
  it("is en-US, on a 12-hour clock with month-first dates and Sunday-first weeks, with no provider", () => {
    const { result } = renderHook(useLocale);
    expect(result.current).toEqual({ locale: "en-US", clockFormat: "12h", dateOrder: "mdy", weekStartsOn: 0 });
  });

  it("gives the named locale's conventions inside a provider", () => {
    const { result } = renderHook(useLocale, { wrapper: inLocale("en-GB") });
    expect(result.current).toEqual({ locale: "en-GB", clockFormat: "24h", dateOrder: "dmy", weekStartsOn: 1 });
  });

  it("takes the nearest provider", () => {
    const outer = inLocale("en-GB");
    const wrapper = ({ children }: PropsWithChildren) => outer({ children: <LocaleProvider locale="ja-JP">{children}</LocaleProvider> });
    const { result } = renderHook(useLocale, { wrapper });
    expect(result.current.locale).toBe("ja-JP");
  });
});

describe("components under a locale", () => {
  it("starts the calendar's week on the locale's first day and names the month in its language", () => {
    render(calendar(), { wrapper: inLocale("de-DE") });
    // German writes "Mo." or "Mo" depending on the ICU data in use.
    expect(dayHeadings()[0]).toMatch(/^Mo\.?$/);
    expect(screen.getByRole("grid", { name: "Februar 2024" })).toBeInTheDocument();
  });

  it("keeps two-letter English day headings", () => {
    render(calendar(), { wrapper: inLocale("en-GB") });
    expect(dayHeadings()).toEqual(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]);
  });

  it("lets a component's own prop override the locale", () => {
    render(calendar({ weekStartsOn: 0 }), { wrapper: inLocale("en-GB") });
    expect(dayHeadings()[0]).toBe("Su");
  });

  it("orders the date picker's segments day first", () => {
    render(<DatePicker />, { wrapper: inLocale("en-GB") });
    expect(precedes(screen.getByRole("spinbutton", { name: "Day" }), screen.getByRole("spinbutton", { name: "Month" }))).toBe(true);
  });

  it("puts the time picker on a 24-hour clock, with no AM/PM segment", () => {
    render(<TimePicker />, { wrapper: inLocale("en-GB") });
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toBeInTheDocument();
    expect(screen.queryByRole("spinbutton", { name: "AM/PM" })).not.toBeInTheDocument();
  });

  it("keeps the AM/PM segment with no provider", () => {
    render(<TimePicker />);
    expect(screen.getByRole("spinbutton", { name: "AM/PM" })).toBeInTheDocument();
  });
});
