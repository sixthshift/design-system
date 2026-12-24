"use client";

import { cn } from "@sixthshift/design-system/utils";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

/**
 * Geometry only, plus the five `--card-*` component tokens.
 *
 * Every colour reads a `--card-*` token whose value is decided by
 * src/components/Card/card.recipe.css. `size` stays here: it is pure geometry
 * (padding, header gap, corner radius), not colour, so it has no reason to
 * move — the same split Message.tsx documents.
 *
 * The ramp is a density axis, not a padding setting. `md` is the middle and
 * the default at 16px, which is also where MUI's `CardContent` and
 * Bootstrap's `.card-body` sit; two steps exist below it for surfaces that
 * repeat dozens of times, and two above for surfaces that are the page.
 *
 *   xs  8px   dense data — table-row cards, compact tiles, many at once
 *   sm  12px  list rows and secondary cards; a line or two of content
 *   md  16px  a standalone content card. The one to reach for by default
 *   lg  24px  primary or feature cards — a main panel, a form container
 *   xl  32px  hero, empty-state and marketing surfaces
 *
 * Steps are 8 · 12 · 16 · 24 · 32, alternating x1.5 and x1.33; 20px is
 * skipped deliberately as the value that breaks that rhythm.
 *
 * Radius scales with padding and never exceeds it — at `xs` a 12px corner
 * against 8px of padding visibly crowds the content. The header gap flattens
 * at both ends instead of tracking padding: it separates a title from an
 * action control, so it has a usability floor and nothing to gain above 16px.
 *
 * `variant` is the other axis, and is optional. With none, a card is
 * outlined and flat: a border, the surface fill and no shadow. That is right
 * on a page the same colour as the card, where a shadow on white-on-white
 * reads as an accident (docs/guide/layout/hierarchy.md). `elevated` adds the shadow,
 * for a page on the grey Base tier, where tonal contrast and shadow together
 * lift the card. `placeholder` is an empty slot where a card will go: a dashed
 * border and no fill. Its transparent background is colour, so it lives in
 * card.recipe.css under `data-variant`; the line and the shadow are geometry
 * and live here. Dashed, not dotted — a 1px dotted line renders as speckle,
 * differs by browser and breaks up at the corners, and FileDropzone already
 * uses dashed for the same idea.
 *
 * Type is deliberately absent from the ramp. Message's `size` carries
 * `text-xs` because Message knows what it holds; Card is a container for
 * arbitrary children, `Heading` and `Body` included, so setting type here
 * would fight the typography ramp at every call site. Containers set
 * spacing; content components set type.
 *
 * `hoverable` lifts a card on hover without making it a button: a card that
 * holds its own link and buttons can't be one itself, since controls don't
 * nest. It adds no cursor, because the card isn't what gets clicked.
 */
export const cardVariants = cva(
  // One literal, deliberately: `useSortedClasses --unsafe` strips the trailing
  // space before a `+`, silently welding the last class of one fragment to the
  // first of the next. A single string means the sorter has nothing to break.
  "card border-(color:--card-border) border bg-(--card-bg) text-(--card-fg)",
  {
    variants: {
      /** `elevated` adds a shadow, for a card on a grey page; `placeholder` is a dashed empty slot. Omit for a flat, outlined card. */
      variant: {
        elevated: "shadow-sm",
        placeholder: "border-dashed",
      },
      /** Padding, header spacing and corner radius: `sm` 12px, `md` 16px, `lg` 24px. */
      size: {
        xs: "rounded-md p-2",
        sm: "rounded-lg p-3",
        md: "rounded-xl p-4",
        lg: "rounded-xl p-6",
        xl: "rounded-xl p-8",
      },
      interactive: {
        true: "hover:border-(color:--card-border-hovered) focus-visible:focus-ring focus-visible:ring-(color:--card-ring) cursor-pointer transition-colors",
        false: "",
      },
      /** Lift the card on hover: a stronger border and a larger shadow. Appearance only; it adds no role, tab stop or click. */
      hoverable: {
        true: "hover:border-(color:--card-border-hovered) transition-[border-color,box-shadow] hover:shadow-md",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      interactive: false,
      hoverable: false,
    },
  }
);

/**
 * `padding="none"`. Applied by Card through `cn`, not as a `cardVariants`
 * axis: `p-0` has to replace the size's own padding, and a caller using the
 * raw `cardVariants()` string would get both.
 *
 * `clip`, not `hidden`: both cut contents to the corners, but `hidden` makes
 * the card a scroll container, which breaks a sticky table header inside it.
 *
 * Clipping also cuts a focus ring drawn outside an element that touches the
 * edge, so a focusable direct child (a row that is itself a link) draws its
 * ring inside instead. Inside a `Card.Section` the padding leaves room.
 */
const edgeToEdge = "overflow-clip p-0 *:focus-visible:focus-ring-inset";

/** `Card.Section`'s padding: the same step `cardVariants` gives the card at each size. */
const sectionVariants = cva(
  // The divider belongs to the second of two adjacent sections, so there is
  // none above the first, and none under a full-bleed image.
  "card-section border-(color:--card-section-border) bg-(--card-section-bg) text-(--card-section-fg) [.card-section+&]:border-t",
  {
    variants: {
      size: {
        xs: "p-2",
        sm: "p-3",
        md: "p-4",
        lg: "p-6",
        xl: "p-8",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

/**
 * Header geometry per size: the gap between title and action, and the space
 * below it.
 *
 * A `<div>`, not a `<header>`. A `<header>` whose nearest sectioning ancestor
 * is the body becomes a `banner` landmark, so two titled cards on one page
 * produced two banners — axe's `landmark-no-duplicate-banner`. A card's header
 * is not the page's banner, and the element bought nothing else here.
 */
const headerVariants = cva("flex items-start justify-between", {
  variants: {
    size: {
      xs: "mb-2 gap-2",
      sm: "mb-3 gap-2",
      md: "mb-4 gap-3",
      lg: "mb-4 gap-4",
      xl: "mb-6 gap-4",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type CardSize = NonNullable<VariantProps<typeof cardVariants>["size"]>;
export type CardVariant = NonNullable<VariantProps<typeof cardVariants>["variant"]>;

/**
 * Widened deliberately, as on Badge: a theme can add an intent in CSS, so the
 * type admits names this file has never heard of.
 */
type Loose<T extends string> = T | (string & {});

/** The system's intent set — the families src/theming/intents.css defines. */
export type CardSectionIntentName = "neutral" | "brand" | "danger" | "success" | "warning";
export type CardSectionIntent = Loose<CardSectionIntentName>;

/** The card's `size`, for its sections' padding. */
const CardSizeContext = React.createContext<CardProps["size"]>(undefined);

export type CardSectionProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Tint the section to say what it means, such as `warning` for "this is out of date". Omit for no tint; `neutral` is a grey one. */
  intent?: CardSectionIntent | undefined;
};

/**
 * One full-width part of a `<Card padding="none">`. It pads itself by the
 * card's `size`, and a line divides it from a section directly before it.
 *
 * `intent` tints the whole band, edge to edge, and sets text that reads on
 * the tint. It is colour only: say what it means in words too.
 */
export const CardSection = React.forwardRef<HTMLDivElement, CardSectionProps>(({ className, intent, ...props }, ref) => {
  const size = React.useContext(CardSizeContext);
  return (
    <div
      ref={ref}
      // Tinted only when asked, so an unset intent is not `neutral`'s grey.
      data-tinted={intent === undefined ? undefined : "true"}
      data-intent={intent}
      className={cn(sectionVariants({ size }), className)}
      {...props}
    />
  );
});
CardSection.displayName = "CardSection";

export type CardProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> &
  Pick<VariantProps<typeof cardVariants>, "size" | "variant" | "hoverable"> & {
    /** `none` lets contents run edge to edge, clipped to the corners, which keep the `size`'s radius. Pad each part with `Card.Section`. Omit for the `size`'s own padding. */
    padding?: "none" | undefined;
    /** Optional header title - string or ReactNode */
    title?: React.ReactNode;
    /** Optional action element displayed on the right side of the header */
    headerAction?: React.ReactNode;
  };

const CardRoot = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, size, padding, hoverable, title, headerAction, children, onClick, onKeyDown, ...props }, ref) => {
    const isInteractive = !!onClick;
    const Header = padding === "none" ? CardSection : "div";

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (isInteractive && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        onClick?.(e as unknown as React.MouseEvent<HTMLDivElement>);
      }
      onKeyDown?.(e);
    };

    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: role="button" + tabIndex are added dynamically when onClick is present
      <div
        ref={ref}
        data-variant={variant}
        className={cn(cardVariants({ variant, size, interactive: isInteractive, hoverable }), padding === "none" && edgeToEdge, className)}
        onClick={onClick}
        onKeyDown={handleKeyDown}
        {...(isInteractive && { role: "button", tabIndex: 0 })}
        {...props}
      >
        <CardSizeContext.Provider value={size}>
          {(title || headerAction) && (
            <Header className={cn(headerVariants({ size }), padding === "none" && "mb-0")}>
              {title && <div className="font-semibold">{title}</div>}
              {headerAction && <div className="shrink-0">{headerAction}</div>}
            </Header>
          )}
          {children}
        </CardSizeContext.Provider>
      </div>
    );
  }
);
CardRoot.displayName = "Card";

/**
 * NOTE: Storybook shows the copy in Card.stories.tsx
 * (`parameters.docs.description.component`), not this comment. react-docgen
 * cannot extract a description from an `Object.assign` / cast export, so a
 * second copy here would only drift. Edit the stories file.
 *
 * @keyboard
 * - With `onClick`: a tab stop, and Enter or Space activates it.
 */
export const Card = Object.assign(CardRoot, { Section: CardSection });
