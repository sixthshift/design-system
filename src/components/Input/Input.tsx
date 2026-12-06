import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import { type FieldSize, fieldBox } from "../../internal/field";

export type InputSize = FieldSize;

export type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> & {
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  /** Height and type size, matching Button's sizes of the same name. Default `md`. Replaces the native `size` attribute, which sets a width in characters — use `className` for width. */
  size?: InputSize | undefined;
};

const iconSlotStyles = `absolute top-1/2 -translate-y-1/2 text-(--input-icon-fg)
  [&_svg]:h-4 [&_svg]:w-4
  [&_button]:flex [&_button]:cursor-pointer [&_button]:appearance-none
  [&_button]:border-0 [&_button]:bg-transparent`;

/**
 * Single-line text input for free-form text entry.
 *
 * Renders a plain `<input>` unless `iconLeft` or `iconRight` is supplied, in
 * which case it wraps the input in a relatively positioned container so an
 * icon — or an icon-styled button — can sit inside the field's padding
 * without affecting layout.
 *
 * Controlled or uncontrolled exactly like a native input (`value`/`onChange`
 * or `defaultValue`), and `type` is forwarded as-is, so `type="password"`,
 * `type="number"`, etc. all work.
 *
 * Meant to be wrapped by `FormField` for label, description and validation
 * wiring. For search, use `SearchInput`, which draws its own field.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, iconLeft, iconRight, size = "md", ...props }, ref) => {
  if (iconLeft || iconRight) {
    return (
      <div className={cn("input relative w-full", fieldBox[size], className)}>
        {iconLeft && <span className={cn(iconSlotStyles, "left-3")}>{iconLeft}</span>}
        <input
          type={type}
          className={cn(
            `input border-(color:--input-border) focus-visible:focus-ring-flush focus-visible:ring-(color:--input-ring) flex h-full w-full rounded-md border bg-(--input-bg) py-1 text-[length:inherit] shadow-xs transition-colors file:border-0 file:bg-(--input-file-bg) file:font-medium file:text-(--input-file-fg) file:text-sm placeholder:text-(--input-placeholder-fg) disabled:cursor-not-allowed disabled:opacity-50 data-[readonly=true]:shadow-none`,
            iconLeft ? "pl-9" : "pl-3",
            iconRight ? "pr-9" : "pr-3"
          )}
          ref={ref}
          data-readonly={props.readOnly || undefined}
          {...props}
        />
        {iconRight && <span className={cn(iconSlotStyles, "right-3")}>{iconRight}</span>}
      </div>
    );
  }

  return (
    <input
      type={type}
      className={cn(
        `input border-(color:--input-border) focus-visible:focus-ring-flush focus-visible:ring-(color:--input-ring) flex w-full rounded-md border bg-(--input-bg) px-3 py-1 shadow-xs transition-colors file:border-0 file:bg-(--input-file-bg) file:font-medium file:text-(--input-file-fg) file:text-sm placeholder:text-(--input-placeholder-fg) disabled:cursor-not-allowed disabled:opacity-50 data-[readonly=true]:shadow-none`,
        fieldBox[size],
        className
      )}
      ref={ref}
      data-readonly={props.readOnly || undefined}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
