# Principles

The rules every page follows. Each links to the doc that has the details.

## Rules

1. **Use a component before writing your own.** If one almost fits, use it and
   say so; a component with three special-case wrappers around it means the
   wrong one was chosen. See [Components](start/components.md).
2. **Say what things mean, not what they look like.** `intent="danger"`, not a
   red class; `text-fg-subtle`, not a grey. Colours that mean nothing in
   particular are not in the system. See [Tokens](reference/tokens.md).
3. **One column first.** Add a second when the page has a second job running
   beside the first: a list beside its item, a page tree beside a page. See
   [The page](layout/page.md).
4. **Pick one density per page.** A page that needs two is two pages. See
   [Hierarchy](layout/hierarchy.md#density).
5. **Use the quietest way that works.** Whitespace and type before
   surfaces, surfaces before colour. Colour must not carry importance or
   grouping; it is for the main action and for state. See
   [Hierarchy](layout/hierarchy.md).
6. **Information about a thing goes on the thing; actions that change things
   get a pause.** Context is shown inline, never only in a tooltip.
   Irreversible actions are confirmed in a dialog that names what will be
   lost. See [Overlays](situations/overlays.md).
7. **Ask only real questions.** Anything the system can decide (defaults,
   obvious orderings) it decides, and says so, rather than asking.
8. **Every page handles its other states**: empty, loading, error. See
   [States](situations/states.md).
9. **Everything works from the keyboard and reads to a screen reader.** See
   [Accessibility](#accessibility) below.
10. **Motion explains a change, or it isn't there.** See
    [Motion](situations/motion.md).

## Accessibility

The components handle their own roles, focus and keyboard behaviour; which
keys do what for each is in the [component reference](reference/components.md).
What's left is the page's:

- **Name every control a person can't see the label of.** An icon-only button
  takes `aria-label`. A control repeated in each table row is named for its
  row: "Role for Jordan Lee", not "Role".
- **Hide decoration.** An icon beside a word is `aria-hidden`; so is an
  `Avatar` beside the name it shows.
- **Never use colour alone.** Pair it with a word or a mark: a status badge
  says "Failed", an added line in a diff starts with `+`.
- **Mark what's loading.** Put `aria-busy="true"` on the region, and a label if
  the wait is long. `Skeleton` and `Spinner` are silent on their own.
- **Keep the tab order the reading order.** Don't reorder with CSS alone.
- **Use the focus utilities.** `focus-visible:focus-ring` on anything you make
  focusable; most elements get it from the theme without a class.
- **Keep text above contrast.** Text on a coloured fill uses the matching
  `fg-on-*` token. On a highlighted row, subtle text moves up to
  `text-fg-normal`, because the subtle grey fails on the highlight.
- **Announce politely.** `Message` with `intent="danger"` interrupts a screen
  reader; every other intent waits its turn. Don't make routine news `danger`.

The patterns are tested for these in every theme: contrast, visible focus on
every tab stop, nothing overflowing at phone width.

## Why

The system aims for a calm interface: spacious by default, dense when the
work needs it, closer to Things or Linear than to a typical admin dashboard.
Most of these rules come from that aim. Quiet tools first, so that colour and
motion still mean something when they appear. One idea per page, so nobody has
to work out which part matters.
