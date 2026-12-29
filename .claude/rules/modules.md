---
paths:
  - "src/**/*.{ts,tsx}"
  - "scripts/**/*.mjs"
  - "e2e/**/*.ts"
  - "backend/**/*.ts"
  - "*.ts"
  - "**/*.cjs"
---
# Modules and types

What the types allow, how failure travels and what names say are in `scripts/review/design.md`. Read it before you shape a module, a type or a name. A file that breaks a rule here comes into line when a commit touches it. The only sweeps are a lint's debt pass, as `.claude/rules/lints.md` runs it, and the pass over the components, directories and page objects from before 2026-12-28, which `.claude/rules/architecture.md` describes.

## Modules

- TypeScript is written as modules, never classes. ESLint refuses a class in `src`, `scripts` and `e2e`. A `.ts` file exports one module, and a `.tsx` file one component, with their types and nothing beside them. Why: Ryan, 2026-11-07, "I do not want free floating functions … I want one function that retunrs an object of behaviors".
- A module is an object of behaviors, each one a transformation of data, and its name is its namespace: `export const candles: Candles = {mergeLive, bucketTrades};`. Its behaviors are always called as methods on that name, `candles.mergeLive(...)`, never destructured or imported loose.
- A module is a function only when it needs something to be built from, or holds state of its own, such as a store, so that each caller and each test gets a fresh one. Why: Ryan, 2026-11-07, "it onlu needs to be a function if it needs something … else it is just an object and the name serves as a form of namespace".
- A hook, `use…`, is React's own shape, so it is not held to the module object's: it is exported as a function from a file of its own name.
- A file that holds one shared value and no behavior, such as the phone's media query, exports that value under its own name: `export const phoneQuery = ...`.
- One module serves one domain, a [bounded context](https://martinfowler.com/bliki/BoundedContext.html) that `docs/contexts.md` maps, and has one reason to change. A caller depends on the object it is handed, not on how that object was built.
- Where the platform or a library already does a job, the code uses it. A hand-written stand-in for it is a hack to remove.
- A function takes one shape of input, never a union it branches on. Why: Ryan, 2026-12-03, "no swiss army functions".
- A file whose shape the framework fixes keeps it: `routes.ts` and the promise a route's `lazy` returns, and `entry.server.tsx`. ESLint names them in `shapedByTheFramework`.
- No default exports, in source, scripts, specs or tool configs. ESLint's `no-restricted-exports` refuses them. A tool's config is a `.cjs` file that sets `module.exports`. Importing a default we don't write, such as Vite's `?url` and `?raw`, is fine. Why: Ryan, 2026-11-07, "NO DEFAULT EXPORTS. this should be a linting rule."
- The site's own data is a `.ts` module, never JSON. ESLint's `modules/no-json-import` refuses the import. `e2e/__test_support/devices.json` and `patience.json` stay JSON, because readers outside the lint's reach, such as `playwright.config.cjs`, read them too; the lint runs in `src` and `e2e`, and its exemption names the readers there.
- A page's title and description live beside the page, in its folder's `*Listing.ts`, or `*Listings.ts` where one folder holds several pages' listings. A listing imports nothing, because the journeys read it without the site's path aliases.
- A file on an owed list (`scripts/lint/owed*.mjs`, or an `owed…` list in `eslint.config.cjs`) gains no more of what its list excuses, though no lint sees it. The list's rule is in `.claude/rules/lints.md`.

## Results and promises

- Data moves through a result one transformation at a time: a step passes a module's function to sand's `Result`, `Maybe` or `asyncResult` through `map`, `mBind` or `either`.
- No bare promise in `src`: no `await`, `.then`, `new Promise` or `async`, and no function that returns a `Promise`. ESLint refuses the four, and a function whose written return type is a `Promise` or a `PromiseLike`, alone or in a union, apart from the files `shapedByTheFramework` names and Join the past's `historyWithTypeScriptAlone.ts`. A promise the platform hands over, such as a fetch or a dynamic import, is wrapped in `asyncResult` where it arrives. Specs, journeys, page objects and test support may await, and page objects take the module shape when touched. Why: Ryan, 2026-11-07, "we have result maybe and asyncReslt. I shouldn't see any bare promises".
- A promise a handler starts and does not wait for, such as React Router's `navigate`, is called with `void` in front. oxlint's `typescript/no-floating-promises` refuses one neither awaited nor dropped that way. It isn't wrapped in `asyncResult`, which is for a promise whose result the code reads.
- Presence is said with `has`, `empty`, `is`, `not` or `maybe` from `@ryandur/sand`, never by comparing to `null` or `undefined`, which ESLint refuses. The same words replace the symbols: `not(x)` for `!x`, `is(x)` for `!!x`, `empty(list)` for `list.length === 0`, and `has(list)` for a length above zero. Code that cannot import sand, inside `page.evaluate` or an init script, uses truthiness, `?.` and `??`. Why: Ryan, 2026-11-08, "these four small function make code a lot more readable".
- Four traps in sand:
  - `empty` and `has` look inside, so one element, or a list of DOM nodes, animations or empty items, reads as empty. Such a list says `not(list.length)` or `is(list.length)`, and one element is asked for with `is` or `maybe`.
  - `not` narrows no type. A guard that narrows says it positively, `if (row) return row;`, or with `maybe`.
  - `map` keeps whatever its function returns, `undefined` included. A member that may be missing is read with `mBind(({y}) => maybe(y))`, or `orElse` answers `undefined` in place of its fallback.
  - `maybe('')` holds the empty string. Text that may be empty is checked as text.

## Choices and state

- A union is tagged by a field called `type`, and a choice among its cases, other than a reducer's on its action, is `unions.caseOf` from `@components/unions`, or `unions.someCaseOf` where only some cases answer and the rest take a fallback. A choice among plain values, such as a string union, is sand's `matchOn`, or a `Record` keyed by the union where every value answers. In `src`, ESLint's `unions/no-switch` refuses a `switch`; the scripts and journeys don't import `@components`, so the rule is `src`'s.
- Each case declares its answer's type, `({by}): State => …`, since TypeScript lets a misspelled field through in an answer it inferred. ESLint's `unions/declared-answers` refuses one that doesn't. It can't see the cases of a matcher imported from another module, so the reviewer reads those.
- The TypeScript-alone files in Market show the language without sand, so each may use what its own part is there to show, and no more. All four branch on a union's case with `if` or a ternary.
  - Join the past's `historyWithTypeScriptAlone.ts` may also use promises, compare to `null` and `undefined`, and use `??` (#644).
  - Open a socket's `tracks.ts`, `coinbaseWithTypeScriptAlone.ts` and `streamWithTypeScriptAlone.ts` may also use try/catch (#900).
- Code in `src` does not mutate. A value is named once with `const`, and a change makes a new value: `map`, `filter`, a spread, a sorted copy, or a `Map` or `URLSearchParams` built from its entries. State that lasts between events lives in a store from `@components/store`, whose reducer is pure. ESLint's `no-restricted-syntax` refuses the rest, specs and their support aside. Why: Ryan, 2026-12-03, "not a fan of mutation".
- A platform object's field is written only when `platformFields` in `eslint.config.cjs` lists it, such as `textContent` or a ref's `current`, or when it is a `dataset` entry written by name. `classList` calls are allowed too. A field a plain-script build needs is added to that list. Two other writes are allowed, each by a line-scoped `eslint-disable-next-line` with its reason: the store's `let` and its one write in `store.ts`, and the `Object.assign` in `entry.client.tsx`. No other write is, and no file is ever taken out of the rule. What makes a new value is not a write: a sort or reverse of a copy, `[...list].sort()` or `rows.map(toRow).reverse()`, and a module's own method with a mutating name, `http`'s `delete`, `usersApi`'s `add` and `delete`, and `tally`'s `add`.
- A reducer that chooses on the type of what it is given, an action or a piece of news, is `reducers.from<State, Action>({…})` from `@components/store`: one case for each type, given the state and the action. `reducers.fromSome` is for a reducer that answers only some of its actions, and keeps the state as it was for the rest. Why: Ryan, 2026-12-21, "make that generic and it could work for every redux style reducer". One that chooses on something else, such as the state's own type or news held inside its action, uses `unions.caseOf`. Two may choose with a ternary: one that takes a single action itself and hands the rest to another reducer, and the accordions' `foldRules`, which its tutorial shows before it teaches a reducer (the lead, 2026-12-21).
- A function that builds an action is made by `actions.creatorsOf<Action>()` from `@components/store`: `const change = actions.creatorsOf<BannerChange>();`, then `lowered: change('lowered')`, called with the action's fields by name in an object written at the call, `bannerChange.lowered({id})`, never a variable, a spread or a creator passed as a callback: the creator copies every key of the object it is handed, and each of those can carry keys its type doesn't show, which TypeScript can't see. One that works a field out first takes what it needs and calls the creator itself, as `bannerChange.raised(message)` does. A `…WithTypeScriptAlone.ts` listing never calls `actions.creatorsOf` itself: it calls the creators its page already has, or writes an action by hand. Why: Ryan, 2026-12-21, "I think we can migrate to this pattern for nearly all of them, and we can make an action creator".
- State that changes together is one reducer, in React or in a store. `.claude/rules/components.md` has the whole rule.
- An action is named for what happened, in the past tense: `drawTaken`, `signInStarted`. ESLint's `unions/past-tense-events` refuses a case of `reducers.from` or `reducers.fromSome`, and a name given to what `actions.creatorsOf` made, when none of its words is a past form. A word counts when it ends in "ed" or is in `irregularPastForms` in `scripts/lint/unions.mjs`; an irregular one not there yet is added in the commit that first uses it. The review holds a word that ends in "ed" and isn't a past form, such as `feed`, an irregular one that is also a present form or another word, such as `let`, `put`, `reset`, `left` or `found`, and a creator imported from another module (the lead, 2026-12-27). Why: a reducer decides what a change does to the state, so the action only tells it what happened.
- A reducer's actions are made by action creators that live beside it: `dispatch(deskCopy.answered({press, answer}))`. ESLint refuses an object written inside `dispatch(...)`.

## Types

- No type assertion: no `as` and no `<T>` before a value, in code or specs. Reshape the code until the types carry it. `as const` stays, because it overrides nothing. oxlint's `typescript/consistent-type-assertions` refuses the rest.

## Names

- A name says what the thing is or does, and a value's name says what its values mean, so no one reads the body or the type to learn it. No generic names (`style`, `data`, `value`, `handle`), no abbreviations, and no word dropped when what is left stops naming the thing. Why: Ryan, 2026-11-08, "names are importnat".
- A module's members never repeat its name or a word the name already says: `travel.eager`, not `travel.eagerTravel`. A module whose name would clash with a value already in use takes another name. Why: the namespace is read at every call.
- A name never borrows a word HTML, CSS or JavaScript already defines, such as span, window, slice, event, layer, grid, table, content, element, node, document, range, selection or target, unless it means that very thing. Names come from the reader's trade: the Tables column is a lookback, a trader's word, not a window. An index may be named `at`, since that is the position `.at()` takes. Why: the site teaches those three languages.
- A name spells American, except where it mirrors a platform name such as `aria-labelledby`. ESLint's `prose/american-spelling` refuses the British words it lists when one is a whole word of a name, so the reviewer catches one inside a longer word. The prose's spelling is the designer's read, since a quotation keeps its source's spelling.
- ESLint's `structure/file-name-case` holds the name of a code file: PascalCase for a component, camelCase for any other module, and no dash for a spec, a journey and test support. An index, a route module, an entry file and a `.d.ts` keep their names. Why: Ryan, 2026-12-05, "all Componnents are pascal case, modules are camel case. class names are kabob case".
- A commit that touches the file that defines a name these rules refuse renames it there and at every use, a tutorial's words included. An older component's name is the exception: it waits for the debt pass that `.claude/rules/architecture.md` describes. A commit that only uses the name owes nothing.

## The page

- No file in `src` reaches for `document`, `window` or `navigator`; ESLint's `page/no-page-globals` refuses them. Code that needs the page takes it as a value, a `Page`, the parts of `window` it uses, which the boot file hands in and a spec builds itself. Exempt are the plain-script builds, which live in their own directories, and `Accordions/plainFoldScript.ts`, a single file a page lists and doesn't run (`vanilla` in `eslint.config.cjs` names them all), the boot files `src/entry.client.tsx`, `src/hydrateTheSite.tsx` and `src/transport/environment.ts`, and specs with their support. No file is exempt beyond those: plain-script code that sits anywhere else moves into its build's directory. Why: Ryan, 2026-11-07, "react should never need anything to use document".
- Script never starts a transition or an animation: `no-restricted-properties` refuses `startViewTransition` and `animate`. Script may set a class or attribute that a style sheet animates, and may read that an animation ended. Why: Ryan, 2026-11-07, "they should solely be css's domain".

## Formatting

- `npm run format` formats with ESLint Stylistic, and lines hold to 120 columns. Strings, template literals, regular expressions and URLs are exempt, so test titles stay whole and searchable.
- No rule enforces the JSX shape: the first props sit on the tag's line and the rest wrap below it, `>` and the closing tag follow the content, and `return <>` takes no parens.
- Prose in JSX breaks only between two words in one text run, never beside an element or a `{' '}`. `prose/breaks-between-words` holds it and fixes most breaks; one before a closing tag that the sentence carries on past, or a `{' '}` that starts a line, is joined by hand. `prose/within-the-limit` refuses a line of prose past 120 columns that has a space between two words before that, even where the line holds a string, and fixes it. A line with no such space, such as one that opens with a long address or a run of `code` elements, may run over, and so may one where what a break moves would still be too long. Where the fix splits a short label inside a line of code, such as a link's name in a spec, put the element on a line of its own instead.
- A change that shortens a line rejoins the wrap it no longer needs. ESLint's `wrap/needless-wrap` refuses a value left on its own line after `=` when it would fit on the line above, and `eslint --fix` joins it.
