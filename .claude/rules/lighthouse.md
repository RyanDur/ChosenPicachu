---
paths:
  - "lighthouserc.json"
  - "scripts/lighthouse/**"
  - "e2e/pages.ts"
  - ".github/workflows/checks.yml"
---

# Lighthouse

- Lighthouse gates accessibility, at 1. A page's size is a warning and never holds a pull request up. Each audited page has a size in `lighthouserc.json` for its document, its style sheets and its script, and a page over one is listed in the run's summary. Nobody sweeps, raises a number or waits for another pull request because of one. A copy of something the site already has is still cut, as it would be anywhere. A new audited page gets its own entry with the card that adds it. Why: Ryan, 2026-12-18, of page size, "something to consider" but "not to hold anything up"; he'll worry more when a page's performance degrades because of it. A pull request audits only the budgeted pages whose files differ from its base's, found by loading each page from both builds (`scripts/lighthouse/changed.mjs`), with the content hashes in asset names and the commit in sample links blanked. It audits a page, too, that may have missed a file: one still loading files when its wait ran out, or one that asked for different files from each build. A change to `lighthouserc.json`, `e2e/pages.ts`, `scripts/lighthouse`, the lockfile, `patches`, `.nvmrc` or the checks workflow audits every page, and so does a comparison that fails. The same checks run on main every night with every page audited. Why: Ryan, 2026-12-04, after a day of green pull requests waiting on full runs: "go ahead" on auditing only the pages a change touches. Performance, best practices and SEO are reported in the run's summary but gate nothing. Why: the performance score is a simulated slow phone that moved by up to 0.2 between runs of the same build and failed pushes on noise. Our own checks cover the rest: errors in the journeys, titles and descriptions in `e2e/names.e2e.ts`, markup in html-validate (Ryan, 2026-11-07).
