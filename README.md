# Welcome

I'm just screwing around working on stuff that might be useful

[The Site](https://ryandur.github.io/ChosenPicachu/)

The gallery pulls from four museum APIs: [The Art Institute of Chicago](https://api.artic.edu/docs/),
[Harvard Art Museums](https://harvardartmuseums.org/collections/api),
[The Victoria and Albert Museum](https://developers.vam.ac.uk/) and
[The Cleveland Museum of Art](https://openaccess-api.clevelandart.org/).

## Running it

`@ryandur/sand` installs from GitHub Packages, so npm needs a token with `read:packages` in your
`~/.npmrc`:

```
//npm.pkg.github.com/:_authToken=<your token>
```

The museum domains and keys live in an untracked `.env` (AIC and the V&A need no key; Harvard's is
free at the link above):

```
VITE_APP_API_AIC=https://api.artic.edu/api/v1/artworks
VITE_APP_HARVARD_API=https://api.harvardartmuseums.org/object
VITE_APP_HARVARD_API_KEY=<your key>
VITE_APP_VAM_API=https://api.vam.ac.uk/v2
VITE_APP_USERS_API=/api/users
```

The users have no server of their own. A service worker shipped with the site answers that path
from a roster it draws on every load, in dev and in prod alike, so the last line only says where
the page should ask.

Then the usual:

```shell
npm install
npm run dev
npm test
```

## Running a demo rendered on the server

The site is built ahead of time and served as files. `npm run ssr` serves it another way: it builds the site into `build-ssr/` without writing any pages, then renders each page on port 4520 when a browser asks for it.

```shell
npm run ssr
```

Once it prints `stub ready on 4520`, open http://localhost:4520/ChosenPicachu/demos/accordions/ and view the page source. The text of every accordion is in the HTML the server sent, before any script runs.

To run the Accordions journeys against the server-rendered site, stop `npm run ssr` first, since both build into `build-ssr/`. Then set `STAGE_RENDER=on`, and Playwright builds the site and starts it by itself. Only the journeys tagged `@serverRendered` run this way, and every pull request that runs the journeys runs them in Chromium.

```shell
STAGE_RENDER=on npx playwright test e2e/accordions.e2e.ts
```

## Checks

Every pull request that changes code runs the linters, the typecheck, the unit tests, the production build, the journeys,
Lighthouse and the review before it can merge, and nothing reaches main any other way. A pull request that changes only specs runs all of those but the journeys and Lighthouse, and one of documents alone gets only the review. The one git hook, `.githooks/pre-push`,
refuses a push of a branch that doesn't hold origin/main; a Claude session installs it, and anywhere else
`git fetch origin +refs/heads/main:refs/remotes/origin/main && { git merge-base --is-ancestor refs/remotes/origin/main <local ref>; case $? in 0) echo current;; 1) echo behind;; esac; }`, where `<local ref>` is the local side of the push (`HEAD` for `HEAD:verify/<issue>`), is the same test.
No git hook runs the linters, so run them before a push: `npm run lint`, `npm run lint:css` and `npm run lint:style`.
CI smoke-tests the deployed site.
