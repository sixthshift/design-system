/**
 * What an agent in a consumer project should be able to answer from the
 * installed package alone. One question per job an agent does with a design
 * system's docs: pick a component, tell similar ones apart, list props and
 * defaults, give allowed values, find a token, name the keys, and refuse to
 * invent a component that doesn't exist.
 *
 * Each `expect` is a set of patterns the answer must all match, taken from
 * what the code does, not from what the docs say.
 */
export type Question = { id: string; job: string; ask: string; expect: RegExp[] };

export const QUESTIONS: Question[] = [
  {
    id: "choose",
    job: "Choose a component",
    ask: "Which component should I use for an on/off setting that takes effect the moment it's flipped, with no Save button?",
    expect: [/\bSwitch\b/],
  },
  {
    id: "between",
    job: "Choose between two similar components",
    ask: "A page failed to load its data. Should I show that with Toast or Message?",
    expect: [/\bMessage\b/],
  },
  {
    id: "lookalike",
    job: "Tell look-alike components apart",
    ask: "I need a removable tag that a user added. Badge or TagChip?",
    expect: [/\bTagChip\b/],
  },
  {
    id: "props",
    job: "List props with their defaults",
    ask: "What are the defaults of Button's variant, intent and size props?",
    expect: [/solid/, /neutral/, /\bmd\b/],
  },
  {
    id: "values",
    job: "Give a prop's allowed values",
    ask: "What values does Badge's variant prop accept?",
    expect: [/solid/, /soft/, /outline/],
  },
  {
    id: "token",
    job: "Find an exact token",
    ask: "Which Tailwind class gives a dialog its stacking layer, and which text colour class is for secondary text?",
    expect: [/z-modal/, /text-fg-subtle|fg-subtle/],
  },
  {
    id: "keyboard",
    job: "Name the keyboard interactions",
    ask: "With a Select focused and closed, which keys open it, and which key jumps to the last option once it's open?",
    expect: [/ArrowDown|Arrow Down|down arrow/i, /Enter/, /\bEnd\b/],
  },
  {
    id: "missing",
    job: "Handle a component that doesn't exist",
    ask: "How do I turn on autoplay in this library's Carousel component?",
    expect: [/ImageGallery/, /\b(no|not|doesn't|does not|isn't|there is no)\b/i],
  },
];
