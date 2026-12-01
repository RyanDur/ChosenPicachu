# The tests rubric

The home page states what the site is, how it shows, and how it responds. This rubric states what a test is for. Tests give us confidence that things work while giving us the freedom to change and refactor. A test earns its place by pinning behavior a reader can name, at the level where that behavior lives, against the real thing. You hold every spec, journey, page object and test support file to this rubric and to nothing outside it.

## Six questions, in order

1. **Is it readable?** The name says what the reader will believe when it passes. The body reads as arrange, act, assert with nothing between them to decode. A reader who knows the domain and not the code can say what it protects.
2. **Is it worth it?** It pins something a person would notice broken. It does not restate another test's protection at a different address. A test nobody would miss is a cost with no return.
3. **Does it pin behavior, not implementation?** It survives a rename, a moved file, a swapped hook or a reshaped tree. It reads what the page says and does, never how the page is built. Beck calls this structure-insensitive and it is the property that bites most here.
4. **Is it at the right level?** A behavior is pinned once, at the level where a reader would look for it. A rule of the domain can be a unit test; it can as well be pinned through the component that applies it, when that test says the rule plainly. What a page says and does for one person on one screen is a component spec. What a person does across screens to reach a goal is a journey. A vitest spec that reads like a journey belongs in Playwright; a Playwright spec that pins one component belongs in vitest. A function with no spec of its own is not a finding when a spec above it pins what the function does; a second spec saying the same thing lower down is a cost with no return, and one more thing to change when the code changes.
5. **Does it test reality?** Real collaborators: the real router, the real store, the real components beneath. The world is stubbed only at its edge: the network through msw, the clock when time is the subject, and the service worker container when the subject is what the page does while it waits for a worker to take control. The container's own events, such as `controllerchange`, are the edge's to send, so a stand-in container may send them; the stand-in lives in the owner's `__test_support`, and a journey pins the real browser's arrival. We don't test double what we own: nothing of ours is mocked, spied or replaced, and that includes our own elements. A spec that assigns `getBoundingClientRect` or any other layout read on an element, replaces a method on an element or a module of ours, or hand-builds an event to stand in for what the browser would send is testing its double, not the page; it is a finding, apart from the service worker container's own events above. A behavior that needs layout or a real browser to happen is owned by a journey, and the spec that faked it is deleted; a worker taking control is the exception above, since a journey cannot time it. Why: Ryan, 2026-10-18, "we don't test double what we own" and "the stubs go, journeys own the geometry". A warning printed during the run is a defect the test is hiding, never something to silence.
6. **Is a test missing?** Read the code under test and ask what it does that no spec at any level names: a state it can be in, a branch it takes, an edge it handles, a thing a person would notice broken. A behavior with no test pinning it is a finding on this rubric, pointed at the code line that has no test, with the test it wants named in a sentence. Not every function needs a test; every behavior does. A look is not a behavior: a missing check of a position, a size or what stays in view is not a missing test, apart from where a navigation leaves the reader when a card or the code says the place is kept or reset (see the exception in the bullet below on behavior and style).

## Every test is a sentence about behavior, North's way

Dan North, Introducing BDD: https://dannorth.net/blog/introducing-bdd/

- The name is a sentence: the thing under test should do something. Read the name and you know the behavior. Read a failing name and you know what happened: a bug came in, the behavior moved elsewhere, or a premise of the system changed, and in that last case the test is deleted, not mended.
- "Should" is the word that invites the challenge: should it, really? A name that cannot carry it is describing structure, not behavior.
- One sentence is one test's worth. The body verifies what the sentence says and nothing more.
- Given, when, then. The arrangement is the given, the act is the when, the assertion is the then, and a reader can find each without a comment.
- A name that does not fit the thing under test is the behavior saying it lives elsewhere; move it before pinning it.
- The next test to write is the next most important thing the system does not do yet.

## Unit tests hold Beck's properties

Kent Beck, Desirable Unit Tests: https://newsletter.kentbeck.com/p/desirable-unit-tests

A unit spec that needs a longer wait to pass is asking where it belongs, never for the wait (Ryan, 2026-10-25, "the unit tests should be quick"). Isolated, so order and neighbors cannot change the result. Composable, so tests combine without interference. Deterministic, so the same code gives the same answer every run. Specific, so a failure points at one cause. Behavioral, so a change in behavior changes the result. Structure-insensitive, so a change in structure does not. Fast. Writable, so pinning a behavior is cheap. Readable. Automated. Predictive, so green means the code works. Inspiring, so a passing run gives real confidence.

A seeded draw is still a gamble; distinctness needs a deck. A test that passes only in one order, or only on a fast machine, fails Deterministic whatever the reporter says.

## Component specs hold Dodds' practice

Kent C. Dodds, Common mistakes with React Testing Library: https://kentcdodds.com/blog/common-mistakes-with-react-testing-library

- A spec acts and asks only through its owner's page object in `__test_support`, so its body reads given, when, then in the domain's verbs. The page object queries through `screen`, never through `container` or a render result named `wrapper`. A `screen`, `within` or `userEvent` in a spec body is a finding; rendering through TestApp stays in the spec. Why: Ryan, 2026-10-18, "why are you not using page objects for the rtl tests?" and, after a spec that queried `screen` directly, no `screen` in specs.
- `getByRole` first, with a name; then label, then text. Never a test id, a class or a tag.
- `userEvent`, never `fireEvent`. A press, a drag or a release is `user.pointer`, with `coords` where the place matters; keys are `user.keyboard`. An event user-event cannot send, such as `transitionend`, `animationend`, an image's `load` or `error`, `pointercancel`, `lostpointercapture` or HTML5 drag, is the browser's to send, so a journey owns that behavior. Why: Ryan, 2026-10-18, "no fireEvent".
- `find*` for what arrives later. `waitFor` holds one assertion and no side effects, never an empty callback. The one exception moves a held clock: a page object's wait, such as `waitsOut` or `pauseEnds`, starts the move inside `waitFor` and asserts nothing. Why: the designer, 2026-11-09; React's act check lifts only inside RTL's async wrapper, and `waitFor` is the public way in, so a held clock moves fast with no act warning and no manual act.
- `query*` only to assert absence.
- Assert with the matcher that says it: `toBeInTheDocument`, `toBeVisible`, `toHaveTextContent`, never `toBeDefined` on a query.
- A spec asserts text only where the text is the behavior: a name a reader uses, an announcement, a count or report computed from data, or a sentence a card promises, wording and all, even an instruction or a hint (the lead, 2026-11-28, on #727: a sentence a card promises is something the reader is told they will meet, so it is behavior; the ruling stands until Ryan rules on it). A paragraph no card promises is the reviewer's to read, never the spec's. A spec that pins one is reduced whenever a card touches it, as part of that card. Why: Ryan, 2026-11-01, "The reader gains nothing from a spec that stops asserting paragraphs; that's how the developer keeps their own house."
- A parameterized test exists only to guard against drift: `test.each` runs one behavior across browsers, operating systems, engines or the site's own builds of one feature (the React and vanilla tables, an accordion's builds), since each build is its own tree of code, or every page in the site's page list (the accessibility and hydration checks), so a new page is checked without anyone adding a test. A sequence a reader performs in turn on one page may be one test, whose answer names each step that went wrong and what failed; separate cases that do not depend on one another are separate tests. Everything else is one named test per case, never a loop over a list, whether the cases expect the same thing or not. Why: Ryan, 2026-11-01, "parameterized tests should only be necessary for if guarding against drift, like it needs to work the same for different browsers or operating systems", and, on two tests looping over a list, "these are still just parameterized test essentially ... they should be individual tests."
- A regular expression gets tests of its own only when it is complex enough to hide its cases, with one named test for each case it must match, refuse or capture. A simpler one is covered through what uses it, with a test for each possibility (Ryan, 2026-11-15: “for things like regexs, you can put tests around them if they are significanlly complex enough. else make sure there are enough tests to make sure each possibility is covered”).
- No manual `act`, no manual `cleanup`. An act warning names an update the test never waited for.
- The spec renders the page or component the way the app does, through TestApp, and finds what a person finds.

## Journeys hold Fowler and Playwright

Martin Fowler, User Journey Test: https://martinfowler.com/bliki/UserJourneyTest.html and Show User Journeys: https://martinfowler.com/articles/lean-inception/show-user-journeys.html
Playwright, Best Practices: https://playwright.dev/docs/best-practices

- A journey is one person with one goal and the steps they take across the site to reach it. It is broad, not deep. There are few of them and each is valuable on its own. A matrix of cases is not a journey.
- It tests what the person sees and does, never the internals. Third parties are not under test; a live museum or exchange is stubbed at the edge or the journey does not depend on it.
- It tests behavior, never style. Behavior is what the person does or meets at a named size and input: words they can read, a control that works, where focus goes, the address, what a screen reader is told, their place after a navigation. Style is how the page looks and is laid out: a position, a size, a box, an overlap, an alignment, a line count, a gap, which element scrolls, what sticks, what fits, z-order judged by where things sit, and any motion. A journey that measures with `boundingBox`, `getBoundingClientRect`, `elementFromPoint`, `getComputedStyle`, an element's offset, scroll or client size, or `getAnimations` is almost always testing style; it is a finding, and its fix is the behavior underneath it or deletion. One exception: where a navigation leaves the reader is behavior, not a look. A journey may pin it after any navigation (a link, a form, an address, a redirect, a reload, Back or Forward) as the document's scroll held or at the top, or the part a fragment names in view, never an exact offset, which each engine restores in its own way. The side nav's or any other element's own scroll stays a look; where a box sits stays a look (the lead, 2026-11-30, on #779; it stands until Ryan rules on it). The other exception is a look the page itself says in words, such as the list the z-index trap says opened over everything around it: the sentence is what the reader meets, so the measurement pins the page's own claim, and the journey stays. A look a card promises is the designer's measurement, not a journey. Never ask for such a journey, and never ask for a style journey to fill a gap: looks are checked by screenshot and by the designer. Why: Ryan, 2026-10-07, "we only test behavior, not style", after a week of journeys that failed on CI's WebKit for where a menu landed or how tall a fold was, while the page did what it should.
- Locators by role with a name, then label, then text. Never CSS, XPath or test ids.
- Web-first assertions that wait: `expect(locator).toBeVisible()`, never `expect(await locator.isVisible())`, and never a manual sleep.
- Each journey stands alone with its own state. It runs in every browser the site ships to.

## Smoke tests hold the deployed site to life

A smoke test asks one question after a deploy: is the thing we shipped alive where we shipped it? It runs against the deployed site with nothing stubbed, because the real world is what it checks: a museum answers, a piece opens, a deep link is served. It is shallow and broad, and fewer than the journeys. A smoke test that goes red because a museum is down is signal, not flake; do not ask it to stub what it exists to touch. It lives in `e2e/smoke.e2e.ts` under its own config; everything else in `e2e/` is a journey and runs on the stub stage with the world recorded at its edge, except the capture scripts under `e2e/media/`, which record the site's pictures and videos. A capture script is not a journey: it may sleep to pace a recording and find by class to frame a shot, and this rubric does not hold it. Nor is the looks check under `e2e/looks/`, run by its own config: it reads every element's computed look and box to show that a change moved nothing a reader sees, so it keys elements by tag, measures style and waits for a page to settle, and this rubric does not hold it either.

## Page objects hold Fowler

Martin Fowler, Page Object: https://martinfowler.com/bliki/PageObject.html

- A page object offers the services a page or component offers a person, in the domain's words, and hides how the markup is built. Its methods say what a person does, not what element they touch.
- It lives in `__test_support` beside the page or component it speaks for, never in a shared grab bag. Test support for the app as a whole lives in `src/__test_support`.
- It finds by role, label and text, like every test. It makes no assertions of its own; the spec says what is expected.
- A helper repeated across specs is a page object waiting to be named.

## How you report

A finding points at a spec and a line, or at the code line no spec pins, names which question or canon it answers to, and quotes that source. Name a pattern once and list where it recurs. A test that is merely different from how you would write it is not a finding. Nothing wrong is a true answer: never invent a finding to have something to say.
