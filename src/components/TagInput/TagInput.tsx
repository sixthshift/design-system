"use client";

import { TagChip, type TagChipShape } from "@sixthshift/design-system/tag-chip";
import { cn } from "@sixthshift/design-system/utils";
import { type AriaAttributes, forwardRef, type KeyboardEvent, useState } from "react";
import { type FieldSize, fieldMinBox, isAriaInvalid } from "../../internal/field";

export type TagInputSize = FieldSize;

/** Vertical padding per size: a chip (22px) fills the line at the size's minimum height. */
const tagInputPadding: Record<TagInputSize, string> = {
  sm: "py-1",
  md: "py-1.5",
  lg: "py-2",
};

export type TagInputProps = {
  /** The tags. */
  value: string[];
  /** Called with the tags as they change. */
  onValueChange: (tags: string[]) => void;
  /** Shown in the empty text field. @default "Add a tag…" */
  placeholder?: string;
  /** Id for the text field, so a `<label htmlFor>` can name it. */
  id?: string;
  className?: string;
  /** Minimum height and type size, matching Button's sizes of the same name. Default `md`. The box grows as tags wrap. @default "md" */
  size?: TagInputSize | undefined;
  /** The tags' corners, as `TagChip`'s `shape`. The field keeps its own corners. */
  tagShape?: TagChipShape | undefined;
  /** Input name for native form submission. Each tag is mirrored into a hidden `<input name="${name}[]">`. */
  name?: string;
  /** The `form` attribute for the hidden inputs, for a TagInput rendered outside its `<form>`. */
  form?: string;
  /** Accessible name for the text field, when there is no `<label htmlFor={id}>`. */
  "aria-label"?: string;
  /** Id of the element that names the text field. */
  "aria-labelledby"?: string;
  /** Ids of the elements that describe the text field. */
  "aria-describedby"?: string;
  /** Set by `FormField` on danger feedback: lands on the text input and turns the field's border red. */
  "aria-invalid"?: AriaAttributes["aria-invalid"];
  /** Set by `FormField` when `required`; lands on the text input. */
  "aria-required"?: AriaAttributes["aria-required"];
};

/**
 * Token input for tags: existing tags render as removable `TagChip`s, typing
 * plus Enter or comma commits a new one, Backspace on an empty field removes
 * the last. Duplicates are ignored. Controlled only — there is no
 * `defaultValue`, the parent always owns `value` and receives changes via
 * `onValueChange`. With `name` set, each tag is mirrored into a hidden
 * `<input name="${name}[]">` for native form submission.
 *
 * The chrome matches `TextInput` (same border/focus tokens) so it sits naturally
 * among other form fields; the field has no visible label of its own, so
 * give it an accessible name via a `<label htmlFor={id}>` (pass `id`) or
 * `aria-label`.
 *
 * @keyboard
 * - Enter or comma: add the typed tag.
 * - Backspace in an empty field: remove the last tag.
 */
export const TagInput = forwardRef<HTMLDivElement, TagInputProps>(
  (
    {
      value,
      onValueChange,
      placeholder = "Add a tag…",
      id,
      className,
      size = "md",
      tagShape,
      name,
      form,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      "aria-required": ariaRequired,
    },
    ref
  ) => {
    const [draft, setDraft] = useState("");

    const commit = () => {
      const tag = draft.trim();
      if (tag && !value.includes(tag)) onValueChange([...value, tag]);
      setDraft("");
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        commit();
      } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
        onValueChange(value.slice(0, -1));
      }
    };

    return (
      <div
        ref={ref}
        data-invalid={isAriaInvalid(ariaInvalid) || undefined}
        className={cn(
          "tag-input border-(color:--tag-input-border) focus-within:focus-ring-flush focus-within:ring-(color:--tag-input-ring) flex flex-wrap items-center gap-1.5 rounded-md border bg-(--tag-input-bg) px-3 shadow-xs transition-colors",
          fieldMinBox[size],
          tagInputPadding[size],
          className
        )}
      >
        {value.map((tag) => (
          <TagChip key={tag} tag={tag} shape={tagShape} onRemove={() => onValueChange(value.filter((t) => t !== tag))} />
        ))}
        {name && value.map((tag) => <input key={tag} type="hidden" name={`${name}[]`} value={tag} {...(form ? { form } : {})} />)}
        <input
          id={id}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          aria-required={ariaRequired}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commit}
          placeholder={value.length > 0 ? "" : placeholder}
          className="min-w-[8ch] flex-1 bg-transparent outline-none placeholder:text-(--tag-input-placeholder-fg)"
        />
      </div>
    );
  }
);
TagInput.displayName = "TagInput";
