# Copy

The words on buttons, headings, errors and empty pages, and the icons beside
them.

## Rules

- **Sentence case everywhere**: page titles, headings, buttons, labels, menu
  items. "Create project", not "Create Project". Capitals only for proper nouns
  and acronyms.
- **Buttons start with a verb and name the thing**: "Delete project", "Send
  invite". Never "OK", "Submit", "Yes".
- **Plain words over technical ones.** "Sign in", not "Authenticate".
- **One word per concept**, used everywhere: in labels, empty states and
  errors alike. If it's a "workspace" in the menu, it's not an "organisation"
  in the error.
- **Say "you"**, not "the user".
- **No exclamation marks, no "Oops", no "Successfully", no apologies**, no
  marketing words ("powerful", "seamless").
- **Errors say what failed and what to do.** Never a code or a stack trace.
- **No emoji in the interface.** Use an icon.

## Patterns

### Buttons

| Do | Don't |
| --- | --- |
| Create project | New project, Create |
| Delete project | Delete, Confirm |
| Save changes | OK, Submit, Apply |
| Saving… (while it runs) | A spinner beside "Save" |

No trailing punctuation.

### Empty states

State the fact, then offer the way in.

```
No projects yet
Projects hold your deploys. Import a repository to create one.
[Import repository]
```

The first line is the fact in a few words; the second says what goes here and
the next step.

### Errors

What failed, then what to try.

```
Couldn't load projects. [Retry]
```

- "Couldn't", in the past tense, not "Can't".
- A verb on the button: Retry, not OK or Dismiss.
- For a field: how to fix it. "Enter an email like name@company.com", not
  "Invalid email".

### Confirming

Name the thing, and what will be lost.

```
Delete acme-website?
This removes the project and its 47 deploys. This can't be undone.
[Cancel] [Delete project]
```

### Success

Past tense, plain: "Invite sent." Not "Successfully sent the invite!"

### Summary lines

The line under a page title: "18 projects · 3 failing". In words rather than
symbols ("8 active this week", not "8 active 7d"), and each part says something
the page doesn't already show.

## Capitalisation and punctuation

- **Sentence case** for everything with words in it.
- **Lowercase** for small metadata: "2d ago", "active".
- **No ALL CAPS** in the text itself. `SectionTitle` and `NavListGroup` titles
  are set in small capitals by their styling; write them in sentence case.
- **Middle dot (·)** between items on one line: "18 projects · 3 failing".
- **Ellipsis (…)** for something in progress: "Saving…", "Loading more…".
- **Periods** on full sentences (empty states, dialog bodies); none on
  buttons, titles or one-line labels.

## Icons

- **Lucide** (`lucide-react`), the set the components use.
- **An icon beside a word is decoration**: `aria-hidden`. The word names it.
- **An icon on its own needs a name**: `aria-label` on its button, plus a
  `Tooltip` for sighted mouse users when the meaning isn't obvious.
- **Only well-known icons go without a label** (close, search, menu, more ⋯).
  Anything else gets a word.
- **Size follows the text**: components size their icons; in your own markup,
  `size-4` beside body text.
- **Flip icons that point along the reading direction** with `rtl:rotate-180`
  (chevrons, arrows).
