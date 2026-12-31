---
paths:
  - "package.json"
  - "package-lock.json"
  - ".github/workflows/checks.yml"
  - ".github/workflows/deploy.yml"
---

# Packages

- React stays on 19.2: `react`, `react-dom`, `@types/react` and `@types/react-dom` each keep the `~` before their version in `package.json`, so an update stays inside 19.2. No check reads the `~`, so the review holds this. Why: the lead, 2026-12-31, after dev2 compared the two builds: 19.3 sends every reader about 16 kB more script, compressed, and brings nothing the site uses. Take it when a feature needs it.
- `package.json` names Playwright's exact version, with no `~` or `^`, and the images in `checks.yml` and `deploy.yml` name it too. They change together, in one pull request, since each Playwright looks for its own browser builds. No check compares them, so the review holds this. Before the push, run every WebKit journey on the new version, `npx playwright test --project='webkit*'`, which takes about a minute. Why: the lead, 2026-12-31, on #1384: the update to 1.66 went up on a part of the journeys, and two on the live table's page timed out in the pull request's own run, because its WebKit took over a second to lay that page out. #1388 made the page's wrappers simpler, and 1.66 came in after it.
