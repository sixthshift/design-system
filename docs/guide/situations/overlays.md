# Overlays

Things that open over the page: dialogs, side panels, popovers, menus and
tooltips.

## Rules

- **Pick by how much attention it should take.** A dialog takes all of it; a
  side panel shares it with the page; a popover is a glance.
- **A dialog is short.** Two or three fields, a confirmation, a quick look. If
  people settle in to edit or read at length, it's a page.
- **Every dialog has a verb.** Its title names what it's for, and its main
  button does it. No verb means it's a panel or a page.
- **Confirm only what can't be undone**, and say exactly what will be lost.
- **Never stack dialogs.** A confirmation needed mid-form is a state inside the
  same dialog.
- **Nothing typed is lost to a stray click or Escape.** Ask before discarding.
- **Tooltips hold text only.** Anything clickable goes in a popover or hover
  card. Nothing important lives only in a tooltip: touch screens can't hover.
- **Focus moves into an overlay when it opens and back to what opened it when it
  closes.** The components do this; don't fight it.

## Choosing

| Need | Use | Feels like |
| --- | --- | --- |
| Confirm something that can't be undone | `ConfirmModal` | A small dialog: the question, Cancel and a red button |
| A short focused task | `Modal` | Centred, page dimmed and unreachable |
| Work alongside the page: details, a longer read, a form beside a list | `Sheet` | Slides in from an edge; the page stays usable |
| A small panel tied to what was clicked: a filter, a quick edit | `Popover` | Anchored, no backdrop |
| A list of actions behind a button | `DropdownMenu` | Anchored menu, arrow keys move |
| A short text label: what an icon button does, a truncated value | `Tooltip` | On hover and focus |
| A preview on hover: a person's card, a linked item | `HoverCard` | On hover and focus, can hold links |

To pick a value the control then shows, use `Select`, not `DropdownMenu`.

## Dialogs

```tsx
<Modal onOpenChange={(open) => !open && close()} size="md" closable aria-label="Create project">
  <Modal.Header>Create project</Modal.Header>
  <Modal.Body>{/* two or three fields */}</Modal.Body>
  <Modal.Footer>
    <Button variant="ghost" intent="neutral" onClick={close}>Cancel</Button>
    <Button intent="brand" onClick={create}>Create project</Button>
  </Modal.Footer>
</Modal>
```

`Modal` shows while it's rendered: render it to open, remove it to close.
`onOpenChange(false)` tells you the person dismissed it.

| `size` | Width | For |
| --- | --- | --- |
| `sm` | 20rem (320px) | A confirmation, one field |
| `md` | 28rem (448px), the default | A short form |
| `lg` | 36rem (576px) | A richer short form, a quick look with more to show |
| `full` | 95% of the screen | Only to preview something large, such as a document or an image |

On a phone (below `narrow`), every dialog becomes a bottom sheet.

- **Header**: names what it's for, in sentence case, no trailing punctuation.
- **Body**: scrolls inside if it must; a body that scrolls a lot should be a
  page.
- **Footer**: up to three buttons, set on the right, the main action last,
  Cancel a `ghost` button before it.
- **Closing**: the X (`closable`), Escape, a click outside, Cancel, or
  finishing. `dismissable={false}` stops Escape and outside clicks for a
  dialog that needs a decision; `dismissOnOutsidePress={false}` stops only
  outside clicks.
- **Unsaved input**: if anything was typed, closing asks first: "Discard
  changes?" with Keep editing and Discard.

### Confirming

```tsx
{deleting && (
  <ConfirmModal
    title="Delete acme-website?"
    description="This removes the project and its 47 deploys. This can't be undone."
    confirmLabel="Delete project"
    onConfirm={remove}
    onClose={() => setDeleting(false)}
  />
)}
```

- The title is the question, naming the thing.
- The description names what will be lost.
- `confirmLabel` repeats the verb and noun ("Delete project"), never "Confirm"
  or "OK".
- **Return the promise from `onConfirm`.** The dialog then shows a spinner,
  can't be closed or clicked twice, and closes when it's done.
- **If it fails, say so and return `false`.** The dialog stays open to try
  again.
- `children` holds anything else the decision needs, such as a reason.
- To make someone type the name first, build it from `Modal`: see
  [Danger zone](../../../src/stories/patterns/settings/DangerZone.stories.tsx).

### Quick looks

A dialog that opens an item from a list, to glance at it and act without
losing your place. Only when it answers a different question than the item's
own page (should I act on this?) rather than repeating the page in a smaller
box. Things people read (documents, messages) skip the quick look and open
their page.

## Side panels

`Sheet` takes `open` and `onOpenChange`, and slides from the `side` you choose:
`right`, `left` or `bottom`. Widths for the side ones: `sm` 22rem, `md` 30rem,
`lg` 40rem. On a phone it fills the screen.

It doesn't dim or block the page and doesn't trap focus: people can keep
working beside it. So clicking outside doesn't close it; Escape and its X do.

Use it for an item's details beside its list, a filter panel, or the app's
navigation on a phone.

## Popovers, menus and hints

- **`Popover`**: `Popover.Trigger` and `Popover.Body`. Small: a few controls or
  a few lines. A popover that needs a scroll bar is a sheet.
- **`DropdownMenu`**: the destructive item last, after a separator, with
  `intent="danger"`. Items say what they do ("Remove from workspace").
- **`Tooltip`**: a few words. It names an icon button for sighted mouse users,
  but the button still needs its own `aria-label`.
- **`HoverCard`**: opens on hover or focus after a short delay. What's in it
  must also be reachable another way, such as the link it's attached to.

## The patterns

- [Forms](../../../src/stories/patterns/forms/Guide.mdx): a form in a dialog.
- [Team and permissions](../../../src/stories/patterns/team/Guide.mdx): row
  menus and a confirmed removal.
- [List and detail](../../../src/stories/patterns/records/Guide.mdx): an item in
  a sheet beside its list.
