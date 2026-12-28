# Feedback

Telling people what happened, what's happening, and what needs their
attention.

## Rules

- **Feedback about an action floats and leaves; feedback about the page stays
  in the page.** A toast for "Project deleted"; a `Message` for "Couldn't
  load projects".
- **Put the news where the person is looking.** A field's error under the
  field; a row's status on the row; the page's problem at the top of the page.
- **Say what happened in the past tense**, plainly: "Invite sent", not
  "Successfully sent the invite!"
- **Interrupt only for trouble.** `danger` interrupts a screen reader; every
  other intent waits its turn.
- **An error offers a way forward** (Retry, Undo, a link), when one exists.
- **Don't confirm what's already visible.** If the change shows on screen, a
  toast saying so is noise.

## Choosing

| News | Use |
| --- | --- |
| An action finished, or failed | `Toast` |
| Something about this page or section, until it's resolved | `Message` |
| A field is wrong, or worth a note | `FormField`'s `feedback` (see [Forms](forms.md)) |
| A thing's state: failed, pending, live | `Badge` on the thing |
| A count of something new | `Badge` beside its label |
| Unsaved changes in a group of fields | `ActionBar` with Discard and Save (see [Forms](forms.md#saving-a-page-of-settings)) |
| Something is loading | `Skeleton` or `Spinner` (see [States](states.md)) |
| Progress toward a total | `ProgressBar` |
| A button's action is running | The button, with `loading`: a spinner, and disabled |

## Toasts

```tsx
const { openToast } = useToast();
openToast({ intent: "success", title: "Invite sent to jordan@acme.example" });
```

`useToast` and `toast()` come from `/overlay`. Toasts appear wherever a
`ToastStack` is mounted; `OverlayProvider` mounts one, so wrapping the app in it
is usually all you need. `toast()` works outside React too, from a store or a
fetch wrapper.

- One line. A title says it; add body text only when there's a next step to
  explain.
- `success` for done, `danger` for failed, `neutral` for anything else.
- A failed action's toast offers Retry when retrying could work. Keep what
  the person typed, so retrying costs nothing.
- Never for form validation: it vanishes before it can be acted on.

## Messages

```tsx
<Message intent="warning" title="Billing will pause on May 1." actions={<Button size="sm">Update card</Button>}>
  Your card on file expires this month.
</Message>
```

- For anything that should stay until it's dealt with: a failed load, a
  warning about the account, a note at the top of a form.
- A title alone when one sentence says it all.
- `neutral` for information; there is no `info` intent.
- `danger` is announced immediately, so reserve it for real errors.

## Badges

- For a state or a category, always with words: "Failed", not a red dot.
- `soft` reads quietly in a dense list; `solid` for the one that must stand
  out.
- `shape="pill"` for a fully round one. Pick one shape for the whole app.
- The same status gets the same intent everywhere.
