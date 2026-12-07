/// <reference types="@testing-library/jest-dom" />
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "./Slider";

describe("Slider", () => {
  it("is a native range input, so it has the slider role and the browser's keys", () => {
    render(<Slider aria-label="Volume" min={10} max={20} step={2} defaultValue={14} />);
    const slider = screen.getByRole("slider", { name: "Volume" });
    expect(slider).toHaveAttribute("type", "range");
    expect(slider).toHaveValue("14");
    expect(slider).toHaveAttribute("step", "2");
  });

  it("reports the new number and fills the track to it", () => {
    const onValueChange = vi.fn();
    render(<Slider aria-label="Volume" defaultValue={0} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "25" } });
    expect(onValueChange).toHaveBeenCalledWith(25);
    expect(slider.style.getPropertyValue("--slider-fill")).toBe("25%");
  });

  it("stays at the parent's value when controlled", () => {
    render(<Slider aria-label="Volume" value={40} onValueChange={() => {}} />);
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "90" } });
    expect(slider).toHaveValue("40");
  });
});
