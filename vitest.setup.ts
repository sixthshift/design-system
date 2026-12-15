/// <reference types="@testing-library/jest-dom" />
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { Temporal } from "./src/date-time";

// Mock scrollTo for TimeColumn component (used in TimePicker and DateTimePicker)
Element.prototype.scrollTo = vi.fn();

// Mock ResizeObserver (not available in happy-dom)
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

/**
 * The clock every unit test starts at: Thursday 12 March 2026, 11:30 in New
 * York (see TZ in vitest.config.ts). Same day as the visual baselines, and
 * nowhere near a month or DST boundary. Without it, anything that reads "today"
 * — a picker's default draft, Calendar's today ring — changes with the date the
 * suite runs on, so a test can pass for most of a month and fail on one day.
 * A test that needs a particular day calls vi.setSystemTime itself.
 *
 * `toFake: ["Date"]` and nothing else, so userEvent's delays and Floating UI's
 * timers stay real; `shouldAdvanceTime` lets the pinned clock tick forward.
 * The Temporal polyfill reads the current time through `Date.now()`, so this
 * pins `Temporal.Now` too. Installed per test because a test that calls
 * vi.useFakeTimers() or vi.useRealTimers() replaces it.
 */
const PINNED_NOW = Temporal.Instant.from("2026-03-12T15:30:00Z").epochMilliseconds;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], shouldAdvanceTime: true });
  vi.setSystemTime(PINNED_NOW);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
