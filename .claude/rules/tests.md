---
paths:
  - "**/__tests__/**"
  - "**/__test_support/**"
  - "e2e/**"
---

# Tests

What a test is for, and how to judge one, is `scripts/review/tests.md`. Read it before you write or change a test. Its limits on text a card promises, parameterized tests, regular expressions and a demo's samples are said only there.

- Tests pin behavior, what a reader does or meets, not looks or CSS values. A look is checked by screenshot before a commit, and a look a card promises is the designer's measurement. Why: a test of a style value pins the sheet, not the page. It breaks when the sheet is reworded and passes when the page is wrong.
- Tests find what a reader finds: by role, label and text, never by class. A test acts and asks only through page objects, in the words of the person it follows, and only the page object finds an element. A journey may press a key or turn the wheel on `page` itself, since neither finds an element. A spec's page objects live in the owner's `__test_support`, a journey's in `e2e/__test_support`. ESLint refuses `screen`, `within` and `userEvent` in a spec under `src`, and `getBy…`, `locator` and `frameLocator` in a journey. Tests that still do it are listed in `scripts/lint/owedPageObjects.mjs`. A commit that touches a listed test moves it to page objects and takes it off the list, and one that leaves it listed is a finding, since the lint can't see a listed file gain a query. Why: Ryan, 2026-12-20, "make sure the tests re using page objects".
- Types are implementation: tsc holds them on every build, so no spec asserts a type. ESLint refuses `expectTypeOf` and `assertType` in `src`'s specs, and oxlint's `typescript/ban-ts-comment` refuses `@ts-expect-error`, `@ts-ignore` and `@ts-nocheck` everywhere. Why: Ryan, 2026-11-15, "we don't test implementation we test behavior".
- Four texts are the canon, by Ryan's word of 2026-10-25: [Beck's desirable unit tests](https://newsletter.kentbeck.com/p/desirable-unit-tests) and [North's Introducing BDD](https://dannorth.net/blog/introducing-bdd/) for every test, [Dodds on Testing Library](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library) for the specs, and [Playwright's best practices](https://playwright.dev/docs/best-practices) for the journeys. Whatever in them can be a lint rule is a lint rule.
- A stand-in for a service outside the site answers with every field the code reads, meaning what the service means by it. Take the meaning from the service's own source or a recorded answer, and name where it came from in the commit. A stand-in written from what our code expects can only agree with it: `player` in Lichess's answer to a new game is whose turn it is, and while our stand-in gave the player's own side there, no test could see everyone seated as White.
