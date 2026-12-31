---
paths:
  - "package.json"
  - "package-lock.json"
  - "patches/**"
  - ".github/workflows/checks.yml"
  - ".github/workflows/deploy.yml"
---

# Packages

- React stays on 19.2: `react`, `react-dom`, `@types/react` and `@types/react-dom` each keep the `~` before their version in `package.json`, so an update stays inside 19.2. No check reads the `~`, so the review holds this. Why: the lead, 2026-12-31, after dev2 compared the two builds: 19.3 sends every reader about 16 kB more script, compressed, and brings nothing the site uses. Take it when a feature needs it.
- `package.json` names Playwright's exact version, with no `~` or `^`, and the images in `checks.yml` and `deploy.yml` name it too. They change together, in one pull request, since each Playwright looks for its own browser builds. No check compares them, so the review holds this. The pull request's own run settles a new version: a change to `package.json` walks every journey in every browser its tags name, on a draft too, so nobody walks them all by hand. Why: the lead, 2026-12-31, on #1384: a part of the journeys had passed by hand on 1.66, and the run then found two on the live table's page that timed out, because its WebKit took over a second to lay that page out. #1388 made the page's wrappers simpler, and 1.66 came in after it.
- A package with a patch in `patches` has its exact version in `package.json`, with no `~` or `^`, and it is the version in the patch's file name. No check compares them, so the review holds this. Why: a patch is made against one version's files, and a refreshed lockfile could bring in a version it no longer fits, which would stop the install or leave the specs without what the patch adds.
- msw stays on 2, with its patch. The review holds this. Why: the lead, 2026-12-31, after dev2 tried 3.0.13: its `setupServer` answers below `fetch`, at the socket. A stub's stream that breaks partway then ends cleanly, so no spec could show what a reader sees when Lichess cuts a list short, and 17 specs failed. The interceptor in 3 that patches `fetch` as 2 does can only be given to `defineNetwork`, from `msw/experimental`, and its type is refused there without a cast. Try 3 again when `setupServer` takes that interceptor, or when a broken stream reaches the reader as an error.
