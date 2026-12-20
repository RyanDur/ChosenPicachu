---
paths:
  - "src/**/*.{ts,tsx,css}"
  - "docs/contexts.md"
---
# Where code lives

`docs/contexts.md` maps the contexts, and `scripts/review/design.md` says where a thing lives. Read both before you add or move a file. Four ESLint rules in `scripts/lint/structure.mjs` hold the files and indexes: `one-export`, `has-index`, `through-index` and `index-top-level`. Tests, test support and the framework's route modules are exempt.

## Files and directories

- A file sits in its context's domain, and some files belong at `src`'s root. A file never moves only to clear a list entry. Why: Ryan, 2026-11-08, "everything needs to be in its domain/context and somethings make sense to be in src".
- A directory holds a subdomain `docs/contexts.md` names, or one part made of more than one module, such as a component with its style sheet. A single file never gets a directory of its own.
- Every directory of code has an index, and its exports leave through it. Code outside imports the directory, never a file inside it. `src` has no index, because nothing imports it as a module.
- An index exports only what code outside imports, by name, from the files directly in it. A subdirectory exports through its own index, and an importer reaches that subdirectory directly.

## What a file exports

- A `.ts` file exports one module, and a `.tsx` file one component, with their types.
- A module is an object whose name is its namespace: `export const candles: Candles = {mergeLive, bucketTrades};`. Its behaviors are always called as methods on that name, `candles.mergeLive(...)`, never destructured or imported loose.
- A module is a function only when it needs something to be built from, or holds state of its own, such as a store, so that each caller and each test gets a fresh one. Why: Ryan, 2026-11-07, "it onlu needs to be a function if it needs something … else it is just an object and the name serves as a form of namespace".
- A hook, `use…`, is exported as a function from a file of its own name.
- A file that holds one shared value and no behavior, such as the phone's media query, exports that value under its own name: `export const phoneQuery = ...`.

## What an index pulls in

- A module every page loads (the root, the rail, `SideNav`) imports only from indexes that export no component it does not itself render. A value that both a component folder and a page-wide module need, such as the concerns, gets a folder of its own. Why: an index carries its components into every bundle that imports it. One such import took the script every page loads from 66 to 106 KB (c570c31e).
