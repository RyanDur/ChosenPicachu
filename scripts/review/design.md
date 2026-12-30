# The design rubric

The home page states what the site is, how it shows, and how it responds. The tests rubric states what a test is for. This rubric states how the code is shaped so that change stays cheap: how modules divide the work, where a thing lives, what the types allow, and how failure travels. Under all of them sits one stance: a functional core and an imperative shell. The shell holds the state, listens, commits and reconciles what stands on screen. You hold every file that ships to this rubric and to nothing outside it.

## SOLID, with a functional core

The [SOLID](https://en.wikipedia.org/wiki/SOLID) principles shape the modules, and functional programming shapes what runs inside them. Why: Ryan, 2026-12-30, "I like a mix of SOLID principles with immutability and the referential transparency of functional". For this code that means:

- A module has one reason to change, and its caller depends on the object it is handed, as `.claude/rules/modules.md` says.
- A new kind of thing is added beside the others, as a file of its own or as a union's new case, and the logic for the other kinds stays as it was. The compiler asks every `unions.caseOf` to answer the new case. A `unions.someCaseOf` hands it the fallback without a word, so the review reads those.
- Two modules that can take each other's place, as each museum can, take the same input and answer with the same results and failures. What a test may stand in for is in `scripts/review/tests.md`.
- A caller is handed what it uses and no more.
- A function in the core is referentially transparent: the same input always gives the same answer, and nothing else changes, so a call could be replaced by its result. The shell hands it the time, a random number, and what storage, the browser or the network answered, as values.

## Where a thing lives

Tim Spann and Initial Capacity, The App Continuum: https://www.appcontinuum.io/

- The site stands at one stage of the continuum, a single application with namespaces and components: `src`'s root holds the application's shell and the contexts every page shares (`navigation`, `page`, `frame`, `pageName`, `environment`, `banners`, `feedback`), `src/pages` its pages, `src/components` the site's controls and the domains its pages read, Market the first, `src/transport` the edge. It stays there until a reason moves it; "not all applications need to evolve and could stop anywhere on the continuum." A push that moves a thing off its stage says why.
- Files group by feature or bounded context, so that all the gallery's files are in one place, never by kind. A directory named common, util, helpers or shared reveals nothing and is a finding.
- A component keeps what it needs local: its data access, its store, its wiring, its style sheet, its page object. `.claude/rules/architecture.md` says when they earn it a directory. A directory is a namespace and the import path reads as one: `@components/DragSortableTable/model` names that table's model, and importing that directory is not reaching in. An index is pure and curated: it exports only what the directory means to offer, by name, and does nothing else, no style sheet, no side effect. An index that carries a side effect, that exports what nobody outside needs, or that re-exports a child module whole under a name so the namespace shows at the use site instead of in the import, is a finding.
- A `.ts` file exports one module object, and its behaviors are its methods. An exported function is a finding when it needs nothing to be built from, or when it sits beside the module object instead of being one of its methods. A function that takes what it is built from and returns the module, or holds state of its own like a store, is allowed (`.claude/rules/modules.md`). Not held to this: a file that holds one shared value and no behavior and exports that value alone; tests, test support and route modules (`.claude/rules/architecture.md`); and a hook, `use…`, which `.claude/rules/modules.md` lets stand alone as React's own shape. `structure/one-export` refuses a second export beside the module; no lint checks whether a lone exported function needs anything to be built from, so the review does.
- "Naming, organizing, and reducing circular dependencies are the three most important things you'll ever do as a programmer." A name that has to be explained, a file that could stand in three directories, and a cycle between two modules are each a finding. oxlint's `import/no-cycle` refuses a cycle between files, but it skips an import marked `type`. So a cycle closed through one of those, or a cycle between two directories, is the review's to catch.

## What the types allow

Scott Wlaschin, Designing with types: https://fsharpforfunandprofit.com/series/designing-with-types/

- An illegal state is unrepresentable. If the code has to check that two fields agree, the type let them disagree.
- A state is a union of its cases, never a set of booleans read together. Three flags that mean one of four things are a finding, pointed at the type.
- A domain value the code reasons about is its own type: a museum is not a bare word, a sort direction is not a string, a chart's kind is a union of the kinds there are. A value the code only carries from one place to another, an id or a price passed along, may stay what the platform makes it.
- Optional means a question mark: `x?: T`, never `x: T | undefined`. An absent value is a Maybe, never null. A library's or the platform's own shape for absence is kept wherever that library reads or answers it. For example, Testing Library's `queryBy*` answers null, and a spec asserts it with `.not.toBeInTheDocument()`. A ref starts at null. A JSX child that renders nothing is null, and a React prop with nothing to say, such as `style`, is left undefined. An effect whose cleanup depends on a Maybe hands back a cleanup that does nothing when it is absent, `.orElse(() => undefined)`, as `useSuggestions.ts` and `TableFrame.tsx` do. There the fallback is the cleanup function itself, not a lazy default: `orElse` takes a value, so `.orElse(() => 0)` answers a function, not 0. An effect that never cleans up returns nothing. Our code carries a Maybe up to the place a library reads, such as a JSX child or a prop, and turns absence back into null or undefined only there. A real fallback, such as `.orElse(0)` for a width or `.orElse('')` for a word, is fine anywhere. A function whose answer our own code reads never returns `T | undefined`.
- A constrained value is built once, at the boundary, and trusted after. Code that re-validates what a type already promises is a finding; code that trusts a value the type never constrained is a bigger one.
- In `src`, a choice among a union's cases is `unions.caseOf`, or `unions.someCaseOf` where only some cases answer, and among a plain value's values sand's `matchOn`, never a `switch`; each case declares its answer's type, since TypeScript checks no answer it inferred for a field the type doesn't have. A hand-written reducer that chooses on its action's type is a finding; `.claude/rules/modules.md` says how one is written and which two are exempt, and no lint sees it. The lints refuse every `switch` in `src` and a case written without its answer's type; a case of a `matchOn` matcher imported from another module is the review's to catch. Code outside `src` can't import `unions`, so a `switch` there stands. Why: Ryan, 2026-12-05, "caseOf should replace all of those switch statments, correct?" and "there is also matchOn" (`.claude/rules/modules.md`).
- The domain's words are the type names, the field names and the union's cases. A type named for its shape rather than its meaning is a finding.

## How failure travels

Scott Wlaschin, Railway Oriented Programming: https://fsharpforfunandprofit.com/rop/

- A function that can fail answers with a Result, and throws nothing across a boundary. sand's `Result` and `Result.Async` are the two tracks; `map`, `mBind`, `onSuccess` and `onFailure` are how they join.
- An error is a value named for what went wrong, in the domain's words. A string message where a case belongs, or an error that says only that something failed, is a finding.
- Failure becomes what a person sees in one place, at the edge, on the page. A component that decides the wording of an error two layers down, or a page that inspects an error's insides to decide, is a finding.
- The success track carries no failure checks; the failure track carries no business logic. A `try` and `catch` inside the domain is a finding; one at the edge that turns a thrown platform error into a Result is the boundary doing its job.
- A promise that can reject is a failure the type does not name. Where the code awaits something of ours, ask whether the rejection has a track.

## What the names say

Carl Alexander, The importance of naming in programming: https://carlalexander.ca/importance-naming-programming/

- A name says what the thing is or does, in words someone who reads the code would use: "Be as clear and explicit as you can be when naming anything." A name that needs its type or its body read before it means anything, such as `style`, `data`, `value`, `handle` or `item` for a thing more particular than an item, is a finding.
- A value's name says what its values mean. A property or a flag whose values have to be decoded from the code that uses them, such as `--toward: 1` for an item that came from the right, is a finding. So is a number that could be read in two units, or an id that could be taken for another kind, when neither its name nor its type says which: `bucketMilliseconds`, never `waits`. Both are a plain `number` or `string` to TypeScript, so the type check passes when they are mixed.
- No abbreviations: "Saving a few characters isn't worth the confusion that an abbreviation might bring." A name is still no longer than its scope needs, since the function around it already says the rest: `category` is enough inside a small one.
- A module member reads as a phrase with its module, `travel.eager`. Dropping a word the module already says is right only when what is left still names the thing. `marks.style`, cut down from `pushedStyle`, says neither whose style it is nor what for, so it is a finding.
- A comment that explains what a name means is a sign the name is wrong.
- A name never borrows a word HTML, CSS or JavaScript already defines, such as `span`, `window`, `slice`, `event`, `table` or `target`, unless it means that very thing (an index named `at` is the position `.at()` takes, so it keeps its name), and it spells American except where it mirrors a platform name such as `aria-labelledby`. Both are findings only in a file whose definition the change touches. Why: Ryan, 2026-11-08, "names like it can cognitvely conflict with names that are built into the three concerns"; 2026-10-25, "I am American."
- A function that returns JSX and is called as `name(arguments)`, or handed to `.map` by name, is a finding, in a spec as anywhere else. `.claude/rules/components.md` makes it a component, named in PascalCase and rendered as `<Name …/>`. ESLint catches a call in the same file; a call of one imported from another file is the review's to catch.

## Settled by ruling

These came up again and again and were ruled. Don't raise them.

- The number of parts in the site's words, such as "Six parts" in a size line or "Parts 1 to 3 find what the trader asked for" on the Tables tab, is written by hand. The lead keeps it true, and a card that changes the parts rewrites it. Deriving it from the list is not asked for. The minutes are computed and stay computed. Why: the lead, #562 and #564.
- An address the site moved (a Tables station, a tutorial's old `?tut=`) moves with script. Without script it lands on the page it now belongs to, and a journey pins that. No id is kept only so an old link finds its place without script. Why: the lead, #564.
- A frame `select` wears `card` without `bare`, because `bare` (`appearance: none`) removes the native arrow. The shared `chevroned` arrow comes with an exhibit's white ground and silver rule, which the frame doesn't wear. Why: the lead, #537 (thread 4622541582).
- The home drawing's fixed data needs no guard where a lookup throws on a miss, such as `ellipsisInside` finding no slab line that starts with the event's tag: the home then throws while it renders, and every pull request that changes the home's code walks the home journeys. A lookup that misses quietly, such as an `indexOf` that gives -1, is not covered by this ruling. The page drawing's lettering and inks, on the home's slab and on the Record's aria-hidden plates (the plates' calls, event names and region names), are part of the picture, so they shrink with the drawing and have no contrast floor. Why: the lead, #584.

## How you report

A finding points at a file and a line, names which section it answers to, and quotes that source. Name a pattern once and list where it recurs. Code that is merely different from how you would write it is not a finding, and a stage the site has chosen not to reach is not a finding. Nothing wrong is a true answer: never invent a finding to have something to say.
