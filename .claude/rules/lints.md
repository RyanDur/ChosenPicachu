---
paths:
  - "scripts/lint/**"
  - "eslint.config.cjs"
  - "stylelint.config.cjs"
---

# Lints

- A rule a lint holds has no list of files that still break it once its debt pass ends. While a pass runs, its list is a ratchet: no file is added, each pull request of the pass takes its files off, and the pass's last pull request leaves it empty and deletes it. The lint can't see a listed file gain a call or a file join the list, so the review holds both. The lists from the 2026-11-07 debt pass, `stillReachForThePage` and `stillMoveOnTheMainThread`, ended empty and are gone; `owedFiles`, the 2026-12-03 no-mutation pass's, ended empty on 2026-12-04 and is gone; `owedReadsByScript` and `owedHrefReads`, the 2026-12-03 read-by-locators pass's, ended empty on 2026-12-21 and are gone; `owedSwitches`, the 2026-12-05 pass's files still to move off `switch`, ended empty on 2026-12-20 and is gone. `owedPageObjects` is the 2026-12-20 page-object pass's: the journeys and specs that still query the page themselves. Devs clear what they touch (`.claude/rules/tests.md`); the lead empties the rest by its own pull requests, a page at a time, and the last of them deletes the list (Ryan, 2026-12-20: "if the devs are touching them they fix it, else YOU fix it"). `refsWithAReason`, `stateWithAReason`, `readsWithAReason` and `motionWithAReason` are not debt: the first holds the files that keep a `useRef` for one of its four reasons, the second the files whose `useState` holds what an element reports about itself, or a tutorial's sample that keeps its state where the reader would, the third the journey files that keep a refused call for theirs, and the fourth names the old-way exhibits' sheet, whose slide and times are what they show. Why: Ryan, 2026-11-07, "keep the ratchet, but all must be gone by the end".
