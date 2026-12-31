---
paths:
  - "package.json"
  - "package-lock.json"
  - ".github/workflows/checks.yml"
  - ".github/workflows/deploy.yml"
---

# Packages

- React stays on 19.2: `react`, `react-dom`, `@types/react` and `@types/react-dom` each keep the `~` before their version in `package.json`, so an update stays inside 19.2. No check reads the `~`, so the review holds this. Why: the lead, 2026-12-31, after dev2 compared the two builds: 19.3 sends every reader about 16 kB more script, compressed, and brings nothing the site uses. Take it when a feature needs it.
- Playwright stays on 1.64.1. `package.json` names that exact version, with no `~` or `^`, and the images in `checks.yml` and `deploy.yml` name it too. They change together, in one pull request, since each Playwright looks for its own browser builds. No check compares them, so the review holds this. Why: the lead, 2026-12-31, the WebKit that comes with 1.66 takes up to 1.15 seconds to lay out the live table's page at a phone's width, where 1.64's takes a millisecond and so does the WebKit in macOS 27.3.1. Two journeys on that page time out there. Try each new version with `npx playwright test --project='webkit, iPhone' e2e/terms.e2e.ts`, since the two journeys run only in that project, and take the first version that passes.
