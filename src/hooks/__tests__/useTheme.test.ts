import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { bootstrapTheme, useTheme } from "../useTheme";

function mockMatchMedia(prefersDark: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: prefersDark && query === "(prefers-color-scheme: dark)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("useTheme", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    mockMatchMedia(false);
  });

  test("defaults to system theme when no theme in localStorage", () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("system");
  });

  test("setTheme persists to localStorage", () => {
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme("dark");
    });

    expect(JSON.parse(localStorage.getItem("theme")!)).toBe("dark");
  });

  test("setTheme updates the theme value", () => {
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme("dark");
    });

    expect(result.current.theme).toBe("dark");

    act(() => {
      result.current.setTheme("light");
    });

    expect(result.current.theme).toBe("light");
  });

  test("toggleTheme cycles between light and dark", () => {
    const { result } = renderHook(() => useTheme());

    // Start from light
    act(() => {
      result.current.setTheme("light");
    });
    expect(result.current.theme).toBe("light");

    // Toggle to dark
    act(() => {
      result.current.toggleTheme();
    });
    expect(result.current.theme).toBe("dark");

    // Toggle back to light
    act(() => {
      result.current.toggleTheme();
    });
    expect(result.current.theme).toBe("light");
  });

  test("resolvedTheme reflects actual theme when set to system with light preference", () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme("system");
    });

    expect(result.current.theme).toBe("system");
    expect(result.current.resolvedTheme).toBe("light");
  });

  test("resolvedTheme reflects actual theme when set to system with dark preference", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme("system");
    });

    expect(result.current.theme).toBe("system");
    expect(result.current.resolvedTheme).toBe("dark");
  });

  test("resolvedTheme matches explicit theme when not system", () => {
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme("dark");
    });

    expect(result.current.resolvedTheme).toBe("dark");

    act(() => {
      result.current.setTheme("light");
    });

    expect(result.current.resolvedTheme).toBe("light");
  });

  test("bootstrapTheme survives storage that throws on access, and paints the system scheme", () => {
    // A private window or blocked site data: reading `window.localStorage`
    // itself throws, before any method is called.
    mockMatchMedia(true);
    const original = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => {
        throw new DOMException("The operation is insecure.", "SecurityError");
      },
    });
    try {
      let cleanup: (() => void) | undefined;
      expect(() => {
        cleanup = bootstrapTheme();
      }).not.toThrow();
      expect(document.documentElement.dataset.theme).toBe("dark");
      cleanup?.();
    } finally {
      if (original) Object.defineProperty(window, "localStorage", original);
    }
  });
});
