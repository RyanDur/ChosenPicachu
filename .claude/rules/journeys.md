---
paths:
  - "e2e/**"
  - "playwright.config.cjs"
---

# Journeys

## What a journey checks

- A journey never asserts where something sits, how big it is, what it overlaps, what stays in view, which element scrolls, or how it moves. ESLint refuses `getComputedStyle`, `computedStyleMap` and `toHaveCSS` in `e2e/` outside `e2e/looks/` and `e2e/media/`. Three things that read like looks are behavior:
  - Where a navigation leaves the reader. A journey may pin it after any navigation (a link, a form, an address, a redirect, a reload, Back or Forward) as the document's scroll held or at the top, or the part a fragment names in view, never an exact offset, which each engine restores in its own way. Any other element's own scroll stays a look (the lead, 2026-11-30, on #779, until Ryan rules on it). Whether the place a jump names lies under the site's bars is measured against those bars, through `siteBars(page).cover`, because whether the reader can see what they jumped to is what they meet, not a style (the lead, 2026-12-25).
  - A look the page itself says in words, such as the list the z-index trap says opened over everything around it. The sentence is what the reader meets, so a journey may measure the page to pin it.
  - Whether a fold shows its text. A panel that clips the text hides it from the reader, while `toBeVisible` still passes. A journey checks it only through `foldJourneys.showsItsText`, or, where the text must show whole, by measuring where it ends against the fold or the frame that would cut it off (the lead, 2026-12-21).
- A link within the site is tested by following it and checking where the reader lands, never by its `href`. A link off the site is checked by the address it opens. ESLint refuses `toHaveAttribute('href', …)` unless the address is an `https://` one off the site. Why: Ryan, 2026-12-03, "I care about where they go".
- Every journey fails if the page throws an error it did not ask for, after any click or drag, not only on arrival: journeys take `test` from `e2e/__test_support/journey.ts`, never straight from `@playwright/test`. Why: a page error after an interaction reaches no assertion, and Lighthouse only ever saw the page as it loaded, in Chrome (Ryan, 2026-11-07).
- In the react world, part 8's table shows the order before a sort until the store has taken it from the address, so before a journey acts on the rows it waits on the read line ("Ordered by: …"), not on the address alone (the lead, 2026-12-12, on #903).

## Reading the page

- A journey finds nothing itself, not even inside what a page object returned (the page-object bullet in `.claude/rules/tests.md`), and the `expect` stays in the journey.
- A journey and its page objects read the page only through locators and web-first assertions, never `page.evaluate` or `document`: a script inside the page checks the DOM or the browser's own events, not what the reader meets. ESLint refuses `evaluate`, `evaluateAll`, `evaluateHandle`, `waitForFunction`, `$eval` and `$$eval` in `e2e/` outside `e2e/looks/` and `e2e/media/`. What only the browser draws, such as a drag image, is the lead's hand check.
- A script that only stages the scene, with nothing read back, stays: `addInitScript` sets the page up before it loads, and `exposeFunction` carries back only a stub's calls, such as a clipboard write, never the DOM or the browser's events.
- These files keep a refused call for good, and only for the reason here. They are listed as `readsWithAReason`:
  - `hydration.ts` sends an event the browser never sends.
  - `frameOf.ts` reloads a frame's document as Firefox's This Frame > Reload Frame does, from a menu Playwright cannot open, and waits until the new frame says it has the page's choices, since the frame shown before the reload looks the same as the new one shown.
  - `anotherWindow.ts` opens another window of the page's origin and posts a message from it into a frame, which no reader can do by hand.
  - `arrival.e2e.ts` reloads the entry the reader is on, because Playwright's own reload in Firefox opens the address anew.
  - `dragover-heard.ts` waits for the browser to fire dragover at the drop's target. Without one WebKit drops nothing, and nothing on the page shows it: the site's own list has no line for it, and the three-items window's events line prints only what its own items heard, so showing the list's would change the demo's words (the lead, 2026-12-05, on #813).
  - `lists.ts` waits for the browser's `dragend`, because a drop that keeps the order changes nothing the reader sees (the lead, 2026-12-05, on #846). It also waits until no item in the list wears `sliding-in` or `sliding-in-again`, because a step during a slide is refused by design and a class locator is refused by `playwright/no-raw-locators`. Those classes leave in the same commit that lets the next step through (#597 and #639; whether the list says it is busy is Ryan's to rule).
  - `scrolling.ts` reads where a navigation left the document's scroll, and waits for two painted frames, which no locator can wait for.
  - `keyboard.ts` reads whether a control has focus, only to know when to stop pressing Tab, because no locator our lints allow says it. It proves nothing by itself, and gives up without a word after its last press. So a journey that calls it then asserts the control is focused, acts on it from the keyboard, or asserts that Tab never reached it (the lead, 2026-12-20 and 2026-12-21).
  - `whole-on-top.ts` measures the look the z-index trap says in words.
  - `drag-reads.ts` keeps four (the lead, 2026-12-11, on #895, and 2026-12-12, on #921). It centers a grip in the view before a carry, because a carry past the view's edge scrolls the page under the pointer, which no hand can do, and before a finger's tap, which lands below its target's center, where the view's edge or a stuck bar can be (the lead, 2026-12-21). It reads the document's selection, to pin that a press selects no text. It records every line the move report announces, to pin that one drag announces exactly one. It counts the animations still running on the chart desk's cards, so a carry's next step waits until the neighbor's slide has ended, which nothing on the page says.

## Motion, retries and engines

- Journeys run as a reader who asks for less motion, and none is retried or skipped. Animation and transition are style, so no test measures them. Motion is looked at before a commit, like any other look, and it fails gracefully where an engine can't do it. Why: Ryan, 2026-10-05, "We do not test style. The animation and transition is a style concern, so we don't test that" and "we should not have to skip any tests if we are just testing behavior." A journey that reads frames passes or fails with the runner's load.
- A test that passes only on retry or alone is a defect. Before blaming a test, check the machine: `pmset -g adapter` should show the full charger, and a killed Playwright run, when the journeys are run by hand to triage, can leave its stage server on 4517 for later runs to reuse. A killed `STAGE_RENDER=on` run can leave one on 4520, and the next such run stops there, since it never reuses a server.
- Some journeys run in one engine, because the test tooling cannot stage them in the others, not because the behavior differs. No other skip joins these without Ryan's ruling, and a Chromium-only journey that an all-engine one covers is deleted (Ryan, 2026-11-01). All but the last run in Chromium, through its DevTools protocol:
  - Ruled by Ryan: a finger canceled mid-resize (`resize-reports.e2e.ts`, 2026-10-22), on a chart's grip (`charts.e2e.ts`, 2026-10-25) and on part 7's sortable list (`drag-sort-grip.e2e.ts`, 2026-11-01); a column whose mouse button is let go outside the page (`seats-taken-while-held.e2e.ts`, 2026-11-08); a new finger resizing after a column move took the held header out of the page (`resize.e2e.ts`, 2026-12-12).
  - Waiting on Ryan's ruling: a finger dragging a table's column (`frame-drag.e2e.ts`; a pointer dispatched from the page fails `setPointerCapture` in every engine), a users page reloaded past its worker (`users.e2e.ts`; a reload that bypasses the worker exists only in Chromium's DevTools protocol), and a worker script that never answers (`users.e2e.ts`, in WebKit, the only engine that lets a route hold it).
- The crawler's reading of each static page's title and description (`names.e2e.ts`) runs under the Chromium project alone. It fetches served HTML and opens no browser, so a second engine would check nothing new (the designer, 2026-10-08).
