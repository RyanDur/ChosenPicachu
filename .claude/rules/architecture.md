---
paths:
  - "src/**/*.{ts,tsx,css}"
  - "docs/contexts.md"
---
# Where code lives

`docs/contexts.md` maps the contexts, and `scripts/review/design.md` says where a thing lives. Read both before you add or move a file. The ESLint rules in `scripts/lint/structure.mjs` hold the files and indexes. Tests and their support are exempt from all of them but `file-name-case`, `no-page-in-a-component` and `no-shell-in-a-domain`, and the route modules that `routeModules` in `structure.mjs` finds are exempt from `one-export` and `has-index`.

## Files and directories

- A file sits in its context's domain, and some files belong at `src`'s root. A file never moves only to clear a list entry. Why: Ryan, 2026-11-08, "everything needs to be in its domain/context and somethings make sense to be in src".
- `src/components` holds the site's controls and the domains its pages read, Market the first, and nothing in it imports from `src/pages`, tests included: ESLint's `structure/no-page-in-a-component` refuses it. Why: Ryan, 2026-12-28, "Move Market".
- A domain in `src/components` takes what it needs of the shell from the page that uses it, as Market's `Trading` takes its `needs`. In a folder there whose name starts in lower case, a file imports from `src/components` and `src/transport` and nothing else in `src`, and a spec may also use the site's test support: ESLint's `structure/no-shell-in-a-domain` refuses the rest. The site's own controls, whose folders start with a capital, may read `@page`. Why: a domain that reaches up into the shell can't stand anywhere else (the lead, 2026-12-28).
- A directory holds a subdomain `docs/contexts.md` names, or one part made of more than one module, such as a component with its style sheet. A component with a style sheet, hook or helper that only it uses has a directory of its own holding them all, never lying loose among other components; a sheet several components wear sits in the directory above them. A page's own sheet stays in the page's directory. This holds for a component a commit adds, and for one a commit gives its first file of its own, whichever of the three that is. The components loose before 2026-12-28 are a debt pass: the lead names a dev for each area, whose next pull request moves it, one area after another from `DragSortableTable` on, and the last brings a lint. Until its area moves, a component that already had a file of its own owes no move. A single file never gets a directory of its own. The review holds these. Why: Ryan, 2026-12-28, "I see components not in there own directories with there css and anything else it is responsible for".
- Every directory of code has an index, and its exports leave through it. Code outside imports the directory, never a file inside it, except a file that `readDirectly` in `scripts/lint/structure.mjs` names, with its reason. `src` has no index, because nothing imports it as a module.
- An index exports only what code outside imports, by name, from the files directly in it. A subdirectory exports through its own index, and an importer reaches that subdirectory directly.

What a file exports, and when a module is an object, a function or a hook, is in `.claude/rules/modules.md`.

## What an index pulls in

- A module every page loads (the root, the rail, `SideNav`) imports only from indexes that export no component it does not itself render. A value that both a component folder and a page-wide module or a plain-script frame need stays out of the index that exports the component. It has a folder of its own when it earns one, with at least two files besides the index. A single file lies loose and goes on `readDirectly`, and its readers import the file itself. Why: an index carries its components into every bundle that imports it. One such import took the script every page loads from 66 to 106 KB (c570c31e).
