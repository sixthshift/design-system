# Forms

Validation, errors and submitting, for every form. Which shape a form takes
(a page, a dialog, a long form, several steps) is in the
[Forms patterns](../../../src/stories/patterns/forms/Guide.mdx); which control
to use for each field is in [Inputs](inputs.md).

## Rules

- **Every field is in a `FormField`**, with a visible label. A placeholder is
  not a label.
- **One column of fields.** Two columns get filled in the wrong order.
- **Check on submit, not as people type.** Then clear each error as soon as
  it's fixed, without another submit.
- **On a failed submit, show the problems twice**: a summary at the top naming
  each one, with focus moved to it, and a line under each field saying how to
  fix it.
- **An error says how to fix it**: "Enter an email like name@company.com",
  not "Invalid".
- **Server and cross-field errors go in a `Message` at the top**, with Retry
  when retrying could work. Never in a toast; it vanishes before it's read.
- **The submit button says what it does** ("Create project", "Send invite"),
  comes last, and is the form's only `brand` button.
- **While submitting, the button shows a spinner** and is disabled (`loading`).
- **Nothing typed is ever lost**: not on a failed submit, not on going back,
  not on closing a dialog by accident. Ask before discarding.
- **A disabled submit button says why**, next to it or at the empty field.

## Fields

`FormField` gives a control its label, description and feedback, and wires up
the accessibility: the label names the control, the description and feedback
describe it, and `feedback` with `intent: "danger"` marks it invalid.

```tsx
<FormField
  label="Email"
  description="We'll send the invite here."
  required
  feedback={errors.email ? { intent: "danger", message: errors.email } : undefined}
>
  <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
</FormField>
```

Feedback is a quiet line under the control: small text in the intent's
colour, with an icon so it doesn't rely on colour. A `danger` line interrupts
a screen reader; `success` and `warning` wait their turn. Show `success`
only when it tells people something they couldn't see ("Username is
available"); never a tick under every valid field.

Fields sit `gap-5` apart.

## Errors

| Error | Where |
| --- | --- |
| One field is wrong | A line under that field (`FormField`'s `feedback`) |
| Several fields were wrong on submit | A `Message intent="danger"` at the top listing them, plus each field's line |
| Fields conflict with each other | A `Message` at the top |
| The server refused or failed | A `Message` at the top, with Retry if it could work |

Wording, from [Copy](../writing/copy.md): what's wrong and how to fix it, in
sentence case, no "please", no apology. "This email is already in use", not
"Sorry, that email is taken".

## Submitting

| Moment | The button |
| --- | --- |
| Ready | Names the action: "Create project", "Save changes" |
| Submitting | The same words with a spinner, disabled: `loading` on `Button` does both |
| Succeeded | The dialog closes, or a toast confirms on a page that stays |
| Failed | Back to ready; the error shows at the top; the values stay |

Buttons sit in one row, the main action last. Cancel is a `ghost` button
before it. Never "OK", "Submit" or "Apply": they don't say what happens.

## Saving a page of settings

- **A setting that stands alone saves the moment it changes**: a `Switch`, the
  theme. No Save button.
- **Several fields that belong together save together**, with an `ActionBar`: it
  appears once something changes, with Discard and Save, and stays in view
  while scrolling.
- Don't auto-save a group of fields; people can't tell whether it took.

```tsx
<ActionBar
  variant="floating"
  role="status"
  className={dirty ? "animate-slide-up-in" : "hidden"}
  message={dirty && "You have unsaved changes"}
>
  {dirty && (
    <>
      <Button type="button" variant="ghost" intent="neutral" disabled={saving} onClick={reset}>Discard</Button>
      <Button type="submit" intent="brand" loading={saving}>Save</Button>
    </>
  )}
</ActionBar>
```

- **Put it last inside the `<form>`**, and save in `onSubmit`, so Enter works
  too.
- **Discard is `type="button"`.** Without it, Discard submits the form.
- **Keep the bar mounted and hidden**, as above. A screen reader announces the
  message only if the `role="status"` element was there first.
- **Where Discard would lose a lot of typing**, ask first with a
  `ConfirmModal`.

The [Settings patterns](../../../src/stories/patterns/settings/Guide.mdx)
show both.

## Forms in a dialog

For two or three fields people fill in without leaving the page. A dialog that
needs more is a page. Escape and Cancel close it; if anything was typed, ask
first:

> Discard changes? What you typed hasn't been saved.
> [Keep editing] [Discard]

[Overlays](overlays.md) has the rest of the dialog rules.

## Editing in place

Click a value to edit it; Enter or leaving the field saves; Escape cancels.
Show that it's in edit mode, and a brief "Saved" afterwards. Only for small,
low-stakes values that people change often; anything with validation or side
effects gets a form.
