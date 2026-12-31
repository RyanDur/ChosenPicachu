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

- Its severity is one of three. A violation is a bug a reader meets, or a broken rule from `AGENTS.md`, `.claude/rules` or a rubric. The others are a concern and a note.
- Its rubric is the file whose rule it answers to, or "correctness".
- Every finding goes in the structured output, an empty list when there are none.

## On a pull request

- Post an inline comment for a violation or a concern only, and begin it with that severity, "Violation:" or "Concern:", in place of any label the skill would give it. A note goes in the structured output and the summary, never on a line, because every conversation on a line holds the merge until it is resolved.
- GitHub refuses a comment on a line outside the diff, and its words are lost. Put one about such a line on the nearest line the diff adds or changes, and after the severity name the file and line it is about.
- Read the pull request's own text with `gh pr view <number>`, since the checkout is on no branch for it to look up. Where it says the change works like another page, it lists what changes on that page and how the build compares (`AGENTS.md`). A missing list is a concern: put it on the first line the diff adds, and say it is about the pull request's text.
- `earlier-findings.json` holds the conversations earlier reviews of this pull request started, each with its replies and whether it is resolved. A finding one of them already raised gets no new inline comment. Judge it by the code at the head, and keep it in the structured output, resolved or not, except in two cases:
  - The code no longer has the problem.
  - The code is unchanged, and the conversation holds either the reviewer's "Agreed." to an argument that the code is right as it stands, or a ruling by the repository's people, a reply that says "Resolved by ruling.". What follows either makes no difference.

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
