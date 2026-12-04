# The site's contexts

The code is organized by what it's about, never by what kind of file it is. A page's title and description sit with the page, in its folder's `*-listing.ts` or `*-listings.ts`. Each context below is a domain in Fowler's sense of a [bounded context](https://martinfowler.com/bliki/BoundedContext.html). A context can hold subdomains, and a subdomain follows the same rules as a context. Inside a context, every `.ts` file is one module: an object named for what it does, or a function that builds one when it needs something to be built from (`AGENTS.md`, Code style). A module's behaviors serve its own context. Another context calls them as methods on the module's name, and never imports a loose helper out of it.

The map was first made from the code on `main` at 82efb32b and is redrawn as the debt pass moves files (last at c570c31e). A file sits in its context's domain. A directory holds a subdomain named here, or one part made of more than one module. A single file never gets a directory of its own (Ryan, 2026-11-08: "everything needs to be in its domain/context and somethings make sense to be in src", "not everything needs to be in a directory"). `src` itself is the application: its root holds the shell and the contexts every page shares, and it has no index, because nothing imports `src` as a module.

## Contexts and their subdomains

- **Frame**: what surrounds every page, at `src`'s root: `root.tsx`, `routes.ts`, `Site.tsx`, `SiteProviders.tsx`, `hydrateTheSite.tsx` and the entries.
  - *Page*: the room's shell. `src/page` (`Header`, `mainLook`, `centeredMainLook`, `PageError`, `closedListings` (the closed room's and the closed site's title and description), `SideNav`, `PageUnknown`, and the rooms the router opens on its own: `ClosedRoom`, `WaitingRoom` and `FallbackPage`, and `ToSavedTab`, the room at each section's root, which opens the place the reader left there or else the saved tab) and `pages/NoRoom`, and `Frame` with its `Rail`, the Frame's part: the side nav and Feedback, rendered once beside every room. `PageRenaming` wraps the Frame in Root, so the rail and the room read an old link under the new names from the first draw after hydration. `renamedOnThePage` gives it the renamed names of the page the reader is on, each page's own map: the Demos' and the Gallery's.
  - *Page name*: the name a page gives itself, in `src/page-name`.
  - *Environment*: the React side of the server settings, in `src/environment`: its provider, its context and `useEnvironment`. The values themselves are Transport's.
  - *Navigation*: addresses and arriving at them, in `src/navigation`: `Paths.ts`, `repository.ts`, `arrival` (the opening fragment and the landing), `scrollPlace.ts` (the key each history entry's scroll position is saved under: the router's key for the entry, or its address when the page was loaded from that address), `search-params` and `Tabs`. `search-params/bounded` is a subdomain of its own, the decoder for a number held between two bounds, because its own chunk keeps it off the Tables and Z-index pages, which load the shared search-params index but never read a bounded number (83 B gzip on Tables and 78 B on Z-index, measured in 4c10c2f1e). `renaming` is a subdomain too: renamed choices, an old link read under the new names. It holds `RenamingAsWritten`, the component that rewrites an address saved with old names, which the Page's `PageRenaming` renders first inside the `renamedNames.OldToNew` provider. It has its own path because the search-params index must export no component: SideNav imports that index on every page. `carried-link` is a subdomain too: the links every page uses, which keep the reader's address, CarriedLink and CarriedNavLink. It sits apart from search-params because SideNav loads it on every page and that index must export no component.
  - *Notices*: what the site tells the reader and what the reader tells it, in `src/banners` and `src/feedback`.
- **Transport**: the site's one way to reach a server, in `src/transport`: `http`, `HTTPError`, `queryString`, `trouble`, `decoded`, and the server settings (`environment`, `unconfigured`), since every value in them is a server's address, key or token. It holds no React, so the plain-script builds can read it.
- **Look**: the style vocabulary. `src/styles`, `classNames` in `src/components`, the quotation's looks and sheet in `src/components/Quotation`.
- **Parts**: the site's own controls, used by several contexts, in `src/components` behind its index: `Menu`, `PillGlider`, `Loading`, `DragSortableTable` (its `model` holds the column-width arithmetic, `shares`), `store` (the store, its reducers and its slices), `arrays.ts`, `grip.svg`, and whether the script has taken over the page: the `hydration` context and `useHydrated` (`hydration.ts`, `useHydrated.ts`). Their provider, `HydrationProvider`, sits in `src/environment` beside `EnvironmentProvider`, so `SiteProviders` takes both providers from one place. A part moves into a context once only one context uses it.
- **Home**: `pages/Home`.
  - *Plates*: the drawing's data and the parts it is drawn from, in `pages/Home/plates`. It stays in Home, which owns the drawing, though Record reads it to hang a flat plate beside each story's heading, as Record keeps `concerns` and `calendar` though Practice reads them.
- **Record**: `pages/Record`, made up of its stories, moments, the concert, the timeline and the research shelf (`sources`). `concerns`, the three concerns the site is built by, has a folder of its own, because Practice and the rail read it and must not carry the moments with it. `calendar`, each moment’s key, date and heading, has a folder of its own for the same reason: Home and Practice link into the record through it.
- **Practice**: `pages/Practice`: the page, its address (`practiceAddress`) and its drawings (`drawings`).
  - *Structure*, *Presentation*, *Behavior*: one subdomain per tab, in `structure`, `presentation` and `behavior`. Each holds its tab's prose and the parts only that tab shows: the landmark map and the table carves; the class list and where a rule lives; the carves and the drawn loops.
- **Demos**: `pages/Demos`.
  - *Course*: what every tab shares. `Recipe`, `Controls` (the dials), `SavedTab`, `TabLink.tsx`, `retiring`, `useLiveChoices` and `retired-choices`, the settings the Demos retired, which the Demos' room drops from the address (a tab that retired its own, as Tables did, names them and drops them in its room), the cascade the plain-script builds share, `components/Explainer`, `components/fibs`.
  - *Market*: the live trades the charts and tables read, in `Demos/Market`: the feed (`coinbase`, its history, the period, the live-trades cap, the period history and the candles), the money formatting, and its actions, slice, store, reads (`marketReads`), the arranged view and the exchange, with the rules that feed the tables: the history fetch (`recentTrades`), the totals for each lookback (`tradeTotals`) and the cells a lookback shows (`cells`). `Market/Trading` holds what only the React build uses: `Trading`, the provider and the hooks. Charts reads Market through its index, and Market imports nothing from Charts. The plain-script frame imports `Market` alone, so React stays out of its bundle.
  - *Accordions*, *Z-index* (`ZIndexDemo`), *Drag sort* (`DragAndDrop`), *Charts*, *Tables*: one subdomain per tab. Each holds its own route.
- **Gallery**: `pages/Gallery`, with `components/room.ts` still outside it. `source.ts` names the museum a tab shows, and `opening.ts` the page the rail's Gallery link opens.
  - *Museums*: `pages/Gallery/museums`, one subdomain per collection: `aic`, `cleveland`, `harvard`, `vam`.
  - *Settings*: `Settings`, `Search` and `PageControl`.
- **Users**: `pages/Users`, its form fields (`FancyFormElements`) and its service worker (`usersServer`, `usersApi`).
- **Games**: `pages/Games`.

A page's `route.tsx` sits in a directory of its own, since `routes.ts` finds pages by that name.

## Where the misplaced files belong

| File today | Imported by | Belongs in |
|---|---|---|
| `components/room.ts` | the gallery only | Gallery › Settings |
| `components/fibs` | Z-index and the demos' tab routes | Demos › Course |
| `components/Explainer` | Charts and Tables | Demos › Course |

`components` is a directory named by kind. The review's design rubric already calls that a finding (`scripts/review/design.md`). Once every file above has moved, it holds only Parts, and it takes that name.
