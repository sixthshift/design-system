# Modals

When to use a modal, what size, how it closes, and when *not* to use one.

Use modals deliberately. A modal is a focused interruption — it earns the user's attention by being modal. Use it when the interruption is justified; otherwise route to a page, open a sheet, or display inline.

## When to use a modal

Three legitimate cases:

| Case | Example |
|---|---|
| **Consequence** | Confirming a delete, archive, or bulk operation |
| **Focused form** | Create a project, invite someone, rename a file |
| **Quick look** | Opening an item from a row to glance at it and act, then return to the list |

If the interaction is *editorial* (deep editing, multi-step), strongly prefer a page. Modals are for short, focused intent — including the quick look, which is short by construction. An item the row already describes fully needs no quick look.

## Sizes

The `Modal` primitive supports three sizes:

| Size | Width | Use for |
|---|---|---|
| `size="sm"` | ~480px | 1–3 fields, simple confirmations, rename dialogs |
| `size="md"` (default) | ~640px | Typical Create flows, single-purpose forms |
| `size="lg"` | ~800px | Inspector/preview modals showing rich content |

If a modal is reaching for `size="lg"`, consider whether it has overgrown its role. Two specific smells:

- **A preview modal at `size="lg"`** — preview modals are five-slot decision frames; they shouldn't need `lg`. If yours does, you're cramming page content into a preview. Strip back.
- **A focused form at `size="lg"`** — if the form needs that much room, it's probably multi-step or workspace-shaped. Route to a page.

### Examples

- `size="sm"` — a rename dialog (one field, focused); confirmation modals
- `size="md"` — Create flows (the default); typical preview modals for resolution entities
- `size="lg"` — reserved for richer focused forms; preview modals shouldn't reach this size

## Structure

Every modal uses the three sub-components: `Header`, `Body`, `Footer`. None are required, but the conventional shape is all three:

```tsx
<Modal onOpenChange={(open) => !open && onClose()} size="md">
  <Modal.Header>Create Item</Modal.Header>
  <Modal.Body>
    {/* content */}
  </Modal.Body>
  <Modal.Footer>
    <Button variant="outline" onClick={onClose}>Cancel</Button>
    <Button variant="solid" onClick={onSave}>Create Item</Button>
  </Modal.Footer>
</Modal>
```

### Header

- A single line, sentence case, no trailing punctuation.
- Names what the modal is *for*: "Create Item", "Delete Document", "Edit Profile".
- No subtitle unless the modal's purpose isn't obvious from the title alone.

### Body

- The actual content (form fields, message, preview).
- Scrolls internally if content overflows; the modal itself doesn't grow indefinitely.
- Density: typically Read or Scan depending on whether it's a preview or a form (see [Density Modes](density.md)).

### Footer

- Buttons aligned right, primary action on the rightmost position.
- Cancel on the left, primary on the right.
- Maximum 3 buttons. If you need more, the modal is doing too much.

## Close affordances

A modal can be closed by any of:

| Affordance | When supported |
|---|---|
| **X button in header** | Always |
| **Escape key** | Default yes; `dismissable={false}` turns it off |
| **Backdrop click** | Default yes, except for forms with unsaved input (prompt first); `dismissOnOutsidePress={false}` turns it off |
| **Cancel button in footer** | When the modal is editorial (form) |
| **Submit button success** | When the action completes |

Modal and Sheet share the two dismissal props and their meaning. `dismissable` (default `true` on both) is the master switch: when false, neither Escape nor an outside press closes the overlay, and only the X button (`closable`) or the caller can. `dismissOnOutsidePress` decides whether an outside press counts while `dismissable` is on, and is the one place the two differ: `true` on Modal, `false` on Sheet, because a sheet is a workspace beside the page and a click on the page is not a request to close it. A master switch rather than an Escape-only flag, so a "must decide" modal stays put with one prop.

### Backdrop click and unsaved input

For modals containing forms with unsaved input, **backdrop click should prompt before closing**, not silently lose data:

> Discard changes? Your edits haven't been saved.
> [Cancel] [Discard]

For read-only modals (previews, inspectors), backdrop click closes immediately.

## Confirmation modals

A confirmation modal is its own pattern. Structure:

```tsx
<Modal onOpenChange={(open) => !open && onClose()} size="sm">
  <Modal.Header>Delete acme-website?</Modal.Header>
  <Modal.Body>
    This removes the project and its 47 deploys. This can't be undone.
  </Modal.Body>
  <Modal.Footer>
    <Button variant="outline" onClick={onClose}>Cancel</Button>
    <Button variant="solid" intent="danger" onClick={onConfirm}>Delete Project</Button>
  </Modal.Footer>
</Modal>
```

Conventions:

- **Title is the question.** "Delete acme-website?" not "Confirm Delete".
- **Body names the consequence.** What specifically will happen, what's irreversible.
- **Confirm button restates the verb + noun.** "Delete Project", not "Confirm" or "OK".
- **Confirm button uses `intent="danger"`** for destructive actions, `intent="brand"` otherwise.
- **Cancel is the default focus.** A user pressing Enter accidentally shouldn't delete.

## Modal vs sheet vs popover

There are three overlay primitives. Pick by what kind of interruption fits:

| Primitive | Feels like | Use for |
|---|---|---|
| **Modal** | Centered, dimmed backdrop, must engage | Forms, confirmations, focused tasks |
| **Sheet** | Slides in from the side, dismissible | Inspectors, contextual detail, longer reads |
| **Popover** | Anchored to a trigger, no backdrop | Menus, tiny edits, info-on-demand |

If the user might want to keep the underlying page partially visible / interactive, prefer **sheet** or **popover**. If the user's attention should be fully on the interruption, **modal**.

## Anti-patterns

- **Modal as deep workspace.** If the user is settling in to edit or read at length, that's the page. A quick look is dismissed in seconds; modal workspaces aren't a thing.
- **Quick look at something people read.** Documents and messages don't get a modal quick look — the list row is the preview, and clicks go to the page. Wrapping them in a modal adds friction without answering a new question.
- **Quick look that mirrors the page.** A quick look that's "the page minus a few cards" is dead weight. The preview must answer a different question (the decision question) than the page (the workspace question). If you can't name two distinct questions, drop the preview.
- **Stacked modals.** Don't open a modal from inside a modal. If a confirmation is needed mid-form, use an inline state in the existing modal.
- **Modal with no clear primary action.** Every modal earns its existence with a verb. If there's no verb, it's a panel.
- **Generic title ("Edit").** Name what's being edited.
- **Silent backdrop dismiss with unsaved data.** Always prompt.
- **Submit and Cancel reversed.** Primary action goes on the right. Reversing this trains users to misread modals across the product.
- **Massive modal with scrolling content.** If the body needs to scroll a lot, this should be a page.

## Accessibility

Handled by the Modal primitive, but worth knowing:

- Focus moves into the modal on open (typically to the first interactive element or a close button).
- Focus is trapped inside the modal while open.
- Escape closes the modal (unless the form-discard prompt is active).
- Focus returns to the trigger on close.
- The modal has `aria-modal="true"` and the rest of the page is `aria-hidden`.

## Related

- [Forms](forms.md) — how forms inside modals behave
- [Design Philosophy (Engineering)](design-philosophy.md) — context vs consequence (modals are consequence)
- [States](states.md) — loading / error states inside modals
