---
paths:
  - "src/**/__tests__/**"
  - "src/**/__test_support/**"
  - "scripts/__tests__/**"
  - "backend/**/__tests__/**"
  - "testSetup.ts"
---

# Specs

- A unit spec is quick. When one times out on a page that is correct, the question is what it renders and whether it belongs in a journey, never a longer wait. Why: Ryan, 2026-10-25, "why is it failing? why is it taking too long? is it tested in the right place? the unit tests should be quick".
- A spec never sends a hand-made event. A press, a drag or a key goes through `userEvent` in the page object, and an event only the browser sends, such as HTML5 drag, a frame's message or `transitionend`, is a journey's. In `src`'s specs and their support, ESLint refuses `fireEvent` and `createEvent` from any path of `@testing-library/react` or `@testing-library/dom`, and any mention of `dispatchEvent` or `postMessage` but a stand-in's own method of that name. Elsewhere the review holds it. `src/components/roster/__test_support/workersContainer.ts` alone may name `dispatchEvent`: its stand-in service-worker container sends its own `controllerchange`, because no browser hands control over late unless the worker's script is held. The stand-in browser, `freshBrowser`, tells a tab's listeners of a save in another tab and of a move through history itself, after it has made the change the event tells of. It also tells a tab that its page was left for another, and that it is back as it was left. It tells a tab that its window changed size, though the stand-in has no size to change. Why: Ryan, 2026-10-18, "no fireEvent".
- A spec never reads or writes `window`'s storage, address or listeners, and never clears them between tests. The app takes the page as a value through its contexts, so each render gets a page of its own, and a spec that needs something saved, a second visit or another tab builds that page and hands it in. The spec of a plain-script build is the exception for messages: it stands the build in the runner's document, so what the build tells its page is heard on that window. `TestApp` reaches the runner's own page for three things only: to hear the reader move, since that is where a spec's presses land; to paint; and to ask whether the page has the focus, unless the spec passes its own `pageHasFocus`. What the app holds is state in a store or a context, changed by named actions through a pure reducer; storage is only where it is saved, read and written outside the reducer. Why: Ryan, 2026-12-19, of a `beforeEach` that cleared both storages: "we shouldn't have to use window in rtl, react should be in charge of the state".
