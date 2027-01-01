# How to review a change

Claude Code's `/code-review` follows this file, and so does a review run by hand. It says how a finding is made and worded. The rules a change is held to are in the files it names.

## What to read first

Read each of these whole before reviewing, and report a finding against one only where its rule holds:

- `AGENTS.md`, the house rules.
- Every file in `.claude/rules` whose `paths` cover a file the change touches.
- `scripts/review/values.md`, what the site values.
- `scripts/review/plain.md`, how a finding is worded.
- The rubric of every reviewer under Reviewers below.

Hold the change to these as well as to correctness.

## Every finding

- Its severity is one of three. A violation is a bug a reader meets, or a broken rule from `AGENTS.md`, `.claude/rules` or a rubric. The others are a concern and a note. A problem that was there before the change, on a line the change leaves alone, is a note, since that debt may be paid in the next pull request. It keeps its full severity when the change brings it back into use, such as a new call to a broken function, or when its rule is owed by any commit that touches the file.
- Its rubric is the file whose rule it answers to, or "correctness".
- Every finding goes in the structured output, an empty list when there are none.

## Reviewers

Each rubric is read whole before the review, and a finding is reported against it only where its rule holds.

### structure
- rubric: `src/pages/Practice/structure/StructurePractice.tsx`
- asks: what things are: the element chosen for the content, the landmarks and their names, the headings, the reading order with the styles off

### presentation
- rubric: `src/pages/Practice/presentation/PresentationPractice.tsx`
- asks: how things show: structure in the component sheet, needs as shared words, the platform's own states before invented ones, constants in the sheet and only runtime values inline

### dynamic-interaction
- rubric: `src/pages/Practice/behavior/BehaviorPractice.tsx`
- asks: how things respond: state that holds only what cannot be derived, events named for what happened, pure transitions, the platform's behavior before script, a keyboard twin for every gesture, changes that announce themselves

### design
- rubric: `scripts/review/design.md`
- asks: how the code is shaped so that change stays cheap: where a thing lives on the app continuum, what the types allow and forbid, and how failure travels on the two tracks of a Result; names that say what a thing is and what its values mean; a functional core under an imperative shell

### tests
- rubric: `scripts/review/tests.md`
- asks: what a test is for: readable, worth having, pinning behavior and not implementation, at the right level, against the real thing, and whether a test is missing; Beck's properties for unit tests, Dodds' practice for component specs, Fowler's journeys and Playwright's practices for e2e, Fowler's page objects beside their owner

### tutorials
- rubric: `scripts/review/tutorials.md`
- asks: what a tutorial on the demos tab owes its reader: claims that are true, a sentence after the opening saying what the tab assumes from earlier tabs with a link to each, terms defined where they first appear, each shared term taught in full on one tab and glossed and linked on the rest, and mechanisms explained before the first build that uses them, a method the cards are told in walked through once before the first card, headings that lead with the answer, an example to press for every idea, a tab that opens with why, the smallest script first with the site's build behind it, the mechanism said in plain words, one idea in each passage, a point stated and not staged

### record
- rubric: `scripts/review/record.md`
- asks: what the record owes its reader: moments that agree with each other on every date, name, count and claim, quotations that are the source's words with a signpost to their page and the page on the shelf, prose that says what each quotation shows, and history told from the sources in the third person

### voice
- rubric: `scripts/review/voice.md`
- asks: how the prose reads, in the author's voice after Fowler and Beck: one point per paragraph opening on something doing something, the fact stated before it is built on, the thing then its reason with no claim wider than the evidence, no blame and no performance, trades told as trades and preferences in the first person, the depth where it belongs, and flow heard aloud
