---
paths:
  - "src/**/__tests__/**"
  - "src/**/__test_support/**"
  - "scripts/__tests__/**"
---

# Specs

- A unit spec is quick. When one times out on a page that is correct, the question is what it renders and whether it belongs in a journey, never a longer wait. Why: Ryan, 2026-10-25, "why is it failing? why is it taking too long? is it tested in the right place? the unit tests should be quick".
- A spec never sends a hand-made event. A press, a drag or a key goes through `userEvent` in the page object, and an event only the browser sends, such as HTML5 drag, a frame's message or `transitionend`, is a journey's. In specs and their support, ESLint refuses `fireEvent` and `createEvent` from any path of `@testing-library/react` or `@testing-library/dom`, and any mention of `dispatchEvent` or `postMessage` but a stand-in's own method of that name. `src/pages/Users/__test_support/workers.ts` alone may name `dispatchEvent`: its stand-in service-worker container sends its own `controllerchange`, because no browser can be made to hand control over late except WebKit, whose journey waits on Ryan's ruling. Why: Ryan, 2026-10-18, "no fireEvent".
