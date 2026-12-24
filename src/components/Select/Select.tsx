"use client";

import { autoUpdate, flip, size as matchWidth, offset, shift, useFloating } from "@floating-ui/react";
import { useControllableState } from "@sixthshift/design-system/hooks";
import { forwardRef, type HTMLAttributes, type ReactElement, type Ref, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { closestBrand } from "../../internal/brandScope";
import { useEscapeLayer } from "../../internal/escapeLayers";
import type { FieldSize } from "../../internal/field";
import { SelectDropdown, selectOptionId } from "./SelectDropdown";
import { SelectTriggerButton, SelectTriggerSearch } from "./SelectTrigger";
import { useSelectKeyboard } from "./useSelectKeyboard";

export type SelectSize = FieldSize;

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
};

type SelectBaseProps<T extends string = string> = Omit<HTMLAttributes<HTMLElement>, "onChange" | "value" | "defaultValue"> & {
  /** The options, each a `value` and a `label`. */
  options: readonly SelectOption<T>[];
  onBlur?: () => void;
  onFocus?: () => void;
  /** Abbreviate the trigger to the value's first letter, with the full value as its title, and stop it opening. @default false */
  collapsed?: boolean;
  /** Disable the select. @default false */
  disabled?: boolean;
  /** Shown when nothing is selected. @default "Select..." */
  placeholder?: string;
  /** Add a search field that filters the options. @default false */
  searchable?: boolean;
  /** Add a button that clears the selection. @default false */
  clearable?: boolean;
  /** Show a tick at the end of the selected option's row. No effect in multiple mode, where every option has a checkbox. @default false */
  showTick?: boolean;
  /** Height and type size of the trigger, matching Button's sizes of the same name. Default `md`. @default "md" */
  size?: SelectSize | undefined;
  /** Input name for native form submission. Selected value(s) are mirrored into hidden `<input>`s, `${name}[]` in multiple mode. */
  name?: string;
  /** The `form` attribute for the hidden input(s), for a Select rendered outside its `<form>`. */
  form?: string;
  /** Marks the combobox `aria-required`. Constraint validation is the caller's job — the mirrored inputs are hidden. @default false */
  required?: boolean;
};

type SelectSingleProps<T extends string = string> = SelectBaseProps<T> & {
  /** Pick one value, or several. */
  mode?: "single";
  /** The selected value, when controlled. */
  value?: T;
  /** The starting value, when uncontrolled. */
  defaultValue?: T;
  /** Called with the picked value. */
  onValueChange?: (value: T) => void;
};

type SelectMultipleProps<T extends string = string> = SelectBaseProps<T> & {
  /** Pick one value, or several. */
  mode: "multiple";
  /** The selected values, when controlled. */
  value?: T[];
  /** The starting values, when uncontrolled. */
  defaultValue?: T[];
  /** Called with the selected values as they change. */
  onValueChange?: (value: T[]) => void;
};

export type SelectProps<T extends string = string> = SelectSingleProps<T> | SelectMultipleProps<T>;

/**
 * `forwardRef` erases the generic, so the implementation takes the ref as an
 * ordinary second argument and the exported `Select` re-declares the generic
 * signature over it. Consumers keep `Select<"a" | "b">` inference *and* get a
 * ref; without the cast they would have to choose.
 */
const SelectRoot = forwardRef(function SelectRoot<T extends string = string>(props: SelectProps<T>, rootRef: Ref<HTMLDivElement>) {
  const {
    options,
    onBlur,
    onFocus,
    collapsed = false,
    className,
    disabled = false,
    placeholder = "Select...",
    searchable = false,
    clearable = false,
    showTick = false,
    size = "md",
    name,
    form,
    required = false,
    ...restProps
  } = props;

  const isMultiple = props.mode === "multiple";

  // Single-mode state
  const [singleValue, setSingleValue] = useControllableState({
    value: !isMultiple ? props.value : undefined,
    defaultValue: (!isMultiple ? props.defaultValue : undefined) ?? ("" as T),
    onChange: !isMultiple ? props.onValueChange : undefined,
  });

  // Multiple-mode state
  const [multiValue, setMultiValue] = useControllableState({
    value: isMultiple ? props.value : undefined,
    defaultValue: (isMultiple ? props.defaultValue : undefined) ?? ([] as T[]),
    onChange: isMultiple ? props.onValueChange : undefined,
  });

  const [open, setOpen] = useControllableState({ value: undefined, defaultValue: false });
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [searchValue, setSearchValue] = useState("");
  const listboxRef = useRef<HTMLDivElement | null>(null);
  // Also held in state: the listbox is portalled, and FloatingPortal creates its
  // container in an effect, so the node lands a commit after `open` flips. A ref
  // alone is still null when the open effect runs — state re-renders us when the
  // node actually arrives.
  const [listboxNode, setListboxNode] = useState<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const wasOpenRef = useRef(false);

  const selectedValues: Set<T> = useMemo(
    () => (isMultiple ? new Set(multiValue) : singleValue ? new Set([singleValue]) : new Set()),
    [isMultiple, multiValue, singleValue]
  );

  // `undefined` when nothing selected matches an option, so the trigger shows
  // the placeholder — in the placeholder colour, not the value's.
  const valueLabel = useMemo(() => {
    if (isMultiple) {
      if (multiValue.length === 0) return undefined;
      if (multiValue.length === 1) return options.find((o) => o.value === multiValue[0])?.label;
      return `${multiValue.length} selected`;
    }
    return options.find((o) => o.value === singleValue)?.label;
  }, [isMultiple, multiValue, singleValue, options]);
  const displayLabel = valueLabel ?? placeholder;

  const filteredOptions = searchable && searchValue ? options.filter((opt) => opt.label.toLowerCase().includes(searchValue.toLowerCase())) : options;
  const hasValue = isMultiple ? multiValue.length > 0 : Boolean(singleValue);
  const showClearButton = clearable && hasValue && !disabled;

  // Floating UI
  const { refs, elements, floatingStyles } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "bottom-start",
    middleware: [
      offset(4),
      flip(),
      shift({ padding: 8 }),
      matchWidth({
        apply({ rects, elements }) {
          Object.assign(elements.floating.style, { width: `${rects.reference.width}px` });
        },
      }),
    ],
    whileElementsMounted: autoUpdate,
  });

  const setListbox = useCallback((node: HTMLDivElement | null) => {
    listboxRef.current = node;
    setListboxNode(node);
  }, []);

  const focusTrigger = useCallback(() => {
    (refs.reference.current as HTMLElement | null)?.focus();
  }, [refs.reference]);

  const handleSelect = useCallback(
    (optionValue: T) => {
      if (isMultiple) {
        setMultiValue(selectedValues.has(optionValue) ? multiValue.filter((v) => v !== optionValue) : [...multiValue, optionValue]);
      } else {
        setSingleValue(optionValue);
        setSearchValue("");
        setOpen(false);
        focusTrigger();
      }
    },
    [isMultiple, selectedValues, multiValue, setMultiValue, setSingleValue, setOpen, focusTrigger]
  );

  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      if (isMultiple) {
        setMultiValue([] as T[]);
      } else {
        setSingleValue("" as T);
      }
    },
    [isMultiple, setMultiValue, setSingleValue]
  );

  const handleListKeyDown = useSelectKeyboard({
    open,
    searchable,
    searchValue,
    highlightedIndex,
    displayOptions: filteredOptions,
    setOpen,
    setHighlightedIndex,
    setSearchValue,
    handleSelect,
    focusTrigger,
  });

  const handleTriggerKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled || collapsed) return;
      if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        setOpen(true);
        return;
      }
      if (searchable && !open && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        setOpen(true);
        return;
      }
      // Focus normally moves into the listbox as it opens, but it can still be
      // on the trigger — the frame the dropdown mounts in, or after the user
      // shift-tabs back to it. Handle navigation here too rather than dropping
      // the keystroke.
      handleListKeyDown(event);
    },
    [disabled, collapsed, open, setOpen, searchable, handleListKeyDown]
  );

  const handleSearchChange = useCallback((val: string) => {
    setSearchValue(val);
    setHighlightedIndex(0);
  }, []);

  // Keep the latest callbacks in a ref. This effect must run when the open state
  // (and derived option state) changes — not whenever a caller passes a fresh
  // inline handler. Listing onFocus/onBlur as dependencies would re-run it on
  // every parent render, resetting the highlighted option and clearing the
  // search box mid-interaction.
  const focusCallbacksRef = useRef({ onFocus, onBlur });
  useEffect(() => {
    focusCallbacksRef.current = { onFocus, onBlur };
  });

  // Focus/blur lifecycle
  useEffect(() => {
    if (open) {
      const firstSelected = filteredOptions.findIndex((opt) => selectedValues.has(opt.value));
      setHighlightedIndex(firstSelected >= 0 ? firstSelected : 0);
      if (!wasOpenRef.current) focusCallbacksRef.current.onFocus?.();
      if (searchable && inputRef.current) inputRef.current.focus({ preventScroll: true });
    } else {
      setHighlightedIndex(-1);
      setSearchValue("");
      if (wasOpenRef.current) focusCallbacksRef.current.onBlur?.();
    }
    wasOpenRef.current = open;
  }, [open, filteredOptions, searchable, selectedValues]);

  // Non-searchable: focus the listbox itself, so arrow keys reach the scoped
  // keydown handler and a screen reader follows aria-activedescendant. The
  // searchable variant keeps focus in its input instead.
  //
  // Both focus calls pass `preventScroll`: they run before floating-ui has
  // placed the portalled dropdown, while it still sits at the top of the
  // document, and a plain focus() would scroll the page there. Once placed,
  // the dropdown is beside the trigger, so there is nothing to scroll to.
  useEffect(() => {
    if (!open || searchable) return;
    listboxNode?.focus({ preventScroll: true });
  }, [open, searchable, listboxNode]);

  // Scroll highlighted option into view
  useEffect(() => {
    if (open && highlightedIndex >= 0) {
      const el = optionRefs.current.get(highlightedIndex);
      if (el && listboxRef.current) {
        const listbox = listboxRef.current;
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (top < listbox.scrollTop) listbox.scrollTop = top;
        else if (bottom > listbox.scrollTop + listbox.clientHeight) listbox.scrollTop = bottom - listbox.clientHeight;
      }
    }
  }, [highlightedIndex, open]);

  // While open, an Escape press closes the dropdown and must not also close
  // a Modal/Sheet this Select is rendered inside.
  useEscapeLayer(open);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (event: MouseEvent) => {
      const target = event.target as Node;
      const reference = refs.reference.current;
      const floating = refs.floating.current;
      if (reference && floating && !(reference as HTMLElement).contains(target) && !floating.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, setOpen, refs]);

  // The listbox id must be unique per instance: it is referenced by
  // aria-controls, and a hardcoded value meant two Selects on one page
  // produced duplicate ids and cross-wired ARIA.
  const listboxId = useId();
  const activeOptionId = open && highlightedIndex >= 0 && highlightedIndex < filteredOptions.length ? selectOptionId(listboxId, highlightedIndex) : undefined;

  // Strip mode from DOM props
  const { mode: _, value: _v, defaultValue: _dv, onValueChange: _oc, ...strippedProps } = restProps as Record<string, unknown>;
  const htmlProps = required ? { "aria-required": true, ...strippedProps } : strippedProps;

  // `role="listbox"` requires an accessible name of its own, and the trigger
  // can't supply one: its label is the current *value*, and in searchable mode
  // it is an input whose name would resolve to whatever has been typed. Use the
  // caller's `aria-label` when there is one, else the placeholder — the closest
  // thing this component has to a field label.
  const listboxLabel = typeof htmlProps["aria-label"] === "string" ? (htmlProps["aria-label"] as string) : placeholder;

  return (
    <>
      {searchable && open && !collapsed ? (
        <SelectTriggerSearch
          setReference={refs.setReference}
          rootRef={rootRef}
          inputRef={inputRef}
          searchValue={searchValue}
          disabled={disabled}
          displayLabel={displayLabel}
          open={open}
          size={size}
          className={className}
          onSearchChange={handleSearchChange}
          onKeyDown={handleListKeyDown}
          listboxId={listboxId}
          activeOptionId={activeOptionId}
          props={htmlProps as React.InputHTMLAttributes<HTMLInputElement>}
        />
      ) : (
        <SelectTriggerButton
          setReference={refs.setReference}
          rootRef={rootRef}
          open={open}
          disabled={disabled}
          collapsed={collapsed}
          displayLabel={displayLabel}
          isPlaceholder={valueLabel === undefined}
          showClearButton={Boolean(showClearButton)}
          size={size}
          className={className}
          onToggle={() => !disabled && !collapsed && setOpen(!open)}
          onKeyDown={handleTriggerKeyDown}
          onClear={handleClear}
          listboxId={listboxId}
          props={htmlProps as HTMLAttributes<HTMLElement>}
        />
      )}

      {/* Hidden inputs mirror the selection for native form submission — same
          contract as DatePicker: rendered inline (not portalled) so they sit
          inside the surrounding <form> unless `form` points elsewhere. */}
      {name && !isMultiple && singleValue && <input type="hidden" name={name} value={singleValue} {...(form ? { form } : {})} />}
      {name && isMultiple && multiValue.map((v) => <input key={v} type="hidden" name={`${name}[]`} value={v} {...(form ? { form } : {})} />)}

      {open && !collapsed && (
        <SelectDropdown
          setFloating={refs.setFloating}
          listboxId={listboxId}
          setListbox={setListbox}
          label={listboxLabel}
          activeOptionId={activeOptionId}
          floatingStyles={floatingStyles}
          brand={closestBrand(elements.domReference)}
          displayOptions={filteredOptions}
          highlightedIndex={highlightedIndex}
          selectedValues={selectedValues}
          searchValue={searchValue}
          optionRefs={optionRefs}
          multiple={isMultiple}
          showTick={showTick && !isMultiple}
          onSelect={handleSelect}
          onHighlight={setHighlightedIndex}
          onKeyDown={handleListKeyDown}
        />
      )}
    </>
  );
});

SelectRoot.displayName = "Select";

/**
 * NOTE: Storybook shows the copy in Select.stories.tsx
 * (`parameters.docs.description.component`), not this comment. react-docgen
 * cannot extract a description from this declaration shape, so keeping a
 * second copy here would only drift. Edit the stories file.
 *
 * @keyboard
 * - ArrowDown, ArrowUp, Enter or Space on the trigger: open.
 * - ArrowDown / ArrowUp: move the highlight. Home / End: first / last option.
 * - Enter (or Space, when not `searchable`): choose the highlighted option.
 * - Typing a letter: jump to the next option that starts with it (when not `searchable`).
 * - Escape: close, and return focus to the trigger. Tab: close.
 */
export const Select = SelectRoot as <T extends string = string>(props: SelectProps<T> & { ref?: Ref<HTMLDivElement> }) => ReactElement;
