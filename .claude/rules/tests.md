---
paths:
  - "**/__tests__/**"
  - "**/__test_support/**"
  - "e2e/**"
---

# Tests

What a test is for, and how to judge one, is `scripts/review/tests.md`. Read it before you write or change a test. Its limits on text a card promises, parameterized tests, regular expressions and a demo's samples are said only there.

- Tests pin behavior, what a reader does or meets, not looks or CSS values. A look is checked by screenshot before a commit, and a look a card promises is the designer's measurement. Why: a test of a style value pins the sheet, not the page. It breaks when the sheet is reworded and passes when the page is wrong.
- Tests find what a reader finds: by role, label and text, never by class. A test acts and asks only through page objects, in the words of the person it follows, and only the page object finds an element. A spec's page object lives in the `__test_support` of the directory that holds the page or component it speaks for, the component's own directory when it has one, whoever imports it, a journey's in `e2e/__test_support`. A page object is named for what it speaks for: in a spec its component, and in a journey, or where no one component is meant, the page or what the reader uses there. Its file has its name, and the review holds both, so a failing test says at once where to look. Its members keep the reader's words. ESLint refuses `screen`, `within` and `userEvent` in a spec under `src`, and `getBy…`, `locator` and `frameLocator` in a journey, with `first`, `last`, `nth`, `all`, `and`, `or` and a locator's `filter`, which pick among what a page object found. A list of the journey's own is filtered with a function written at the call. Why: Ryan, 2026-12-20, "make sure the tests re using page objects".
- Types are implementation: tsc holds them on every build, so no spec asserts a type. ESLint refuses `expectTypeOf` and `assertType` in `src`'s specs, and oxlint's `typescript/ban-ts-comment` refuses `@ts-expect-error`, `@ts-ignore` and `@ts-nocheck` everywhere. Why: Ryan, 2026-11-15, "we don't test implementation we test behavior".
- Four texts are the canon, by Ryan's word of 2026-10-25: [Beck's desirable unit tests](https://newsletter.kentbeck.com/p/desirable-unit-tests) and [North's Introducing BDD](https://dannorth.net/blog/introducing-bdd/) for every test, [Dodds on Testing Library](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library) for the specs, and [Playwright's best practices](https://playwright.dev/docs/best-practices) for the journeys. Whatever in them can be a lint rule is a lint rule.
- A stand-in for a service outside the site answers with every field the code reads, meaning what the service means by it. Take the meaning from the service's own source or a recorded answer, and name where it came from in the commit. A stand-in written from what our code expects can only agree with it: `player` in Lichess's answer to a new game is whose turn it is, and while our stand-in gave the player's own side there, no test could see everyone seated as White.
