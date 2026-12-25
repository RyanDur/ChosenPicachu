---
paths:
  - "**/*.css"
  - "stylelint.config.cjs"
---

# Style sheets

How things show is the Presentation concern, `src/pages/Practice/presentation/PresentationPractice.tsx`. The review holds a style sheet to it.

## Where a rule lives

- Structure goes in the component's own sheet, shared needs come from `src/styles`, and type comes only from `src/styles/typography.css` classes on the element. stylelint refuses a look (color, border, type, shadow, radius, fill) in a component sheet, with no excused list. Geometry, counters, opacity and overflow are structure, and so is `anchor-scope` (the lead, 2026-11-27, on #708).
- A tag is styled only in the reset. Everywhere else a rule names a class, so a table's cells and a fold's parts wear a word. Why: a rule on a bare tag reaches every such element a later change puts inside the component, and the class list no longer says what the element is.
- A component's sheet stays near the component: in its own directory or any directory above it, so a family's shared sheet sits at the family's root. The shared words in `src/styles` always count; the lint also reads `src/index.css`, the import list, as shared. ESLint refuses a class no sheet's selector reads, and an own class put behind a shared word. Why: Ryan, 2026-10-09, "in a react app, keep the specific style sheet near the component, and all the shared styles at the root", and "Own dir or ancestor".
- DragSortableTable's parts write their own structural classes, and a page passes only its column words. The vanilla table frame is its own world and counts the sheets it imports (Ryan, 2026-10-09, "Parts dress themselves").
- A token in `spacing.css` that scales with the type is a multiple of `--root-font-size`, and none is written in `rem`; the review holds a new token to it. Why: the tokens are also read on the root, the page's scroll-padding among them, and on the root WebKit reads `rem` against its default 16px, not the site's 10px. `--root-font-size` is `1em` worked out on the root, which every engine reads as the root's own size, and the root's children inherit it as a length. Safari stopped a jump to a heading 59px under the bars, where Chromium stops it 16px under (the lead, 2026-12-25).
- Every custom property a sheet defines is read somewhere in `src`, by `var()` or spelled with its dashes in a script, or is held by a lint rule in `scripts/lint`, as `chosen/named-breakpoints` holds the breakpoints in spacing.css. One nothing reads is deleted, and stylelint's `chosen/token-read` refuses it. Why: Ryan, 2026-11-27, "yes, add the lints", after review kept finding rules the code broke as it was written, an unread token among them.

## Layout

- The parent defines the spaces and its children fill them. The grid names its columns and rows, each child says only which one it is in, and it takes all of it. A child never sets or works out its own width, and never centers itself: the space beside it is a track of the parent's. Why: Ryan, 2026-12-19, "let the children always take up 100 % of the space, and make the parent define the spaces, it might make responsiveness easier to maintain and control".
- A breakpoint changes the parent's tracks, and the children stay as they are. `Games/Chess/ChessGame.css` is the one to copy.
- A track takes what is left as `fr`, not as a sum. A length, a `min()` or a `minmax()` is for a limit the `fr` can't know, such as a board no taller than the window, or the least width a list can be read at.
- A child with an `aspect-ratio` says `inline-size: 100%`, and where its rows are a subgrid's, the parent names its row as well. Why: WebKit gives it no height from a stretched width (the lead, 2026-12-19).
- A thing as wide as its own words, such as a button, a date or a tag, is not stretched. `justify-self: start` or `end` may say which end of its space it stands at. To center it, the parent says `justify-items: center`.
- These still size themselves: a dialog, a popover or a banner, since no parent's grid holds it; a thing drawn at a size, such as an icon, a portrait, a diagram or the home drawing; a panel that slides away, which keeps its open width so its words don't wrap again on the way (`Demos/PageWithParts.css`); and a code line's indent where the code box is narrower than 20rem, which caps itself at half its line's width so a deep indent never pushes its code past the edge, since a line's spaces have no parent track to be sized by. Indents deeper than half the line then look alike, the price of a code box that doesn't scroll sideways at that width (`Demos/Snippet.css`, the lead on #1081, 2026-12-25). An exhibit whose point is the placing, as in the z-index tab, is left as it is.

## Breakpoints

- A sheet breaks only at a breakpoint spacing.css names, or at one `stylelint.config.cjs` lists as that sheet's own. `chosen/named-breakpoints` refuses the rest. It holds only the number, not whether the query reads < or <=, and a sheet left on an old number passes while another name still holds that number.
- A query more than one sheet needs is written once, as a custom media in spacing.css, and read by name, as `@media (--phone)`. `scripts/customMedia.mjs` expands it through PostCSS for the build, the dev server, the frames and the drawings, since no browser reads one yet. The same lint refuses a custom media spacing.css doesn't define, one defined in any other sheet, and a query that writes out one spacing.css defines, whatever the order of its conditions and whichever other names either of them reads. A copy spelled another way, with a media type or a breakpoint before its feature, is the review's to catch. Why: the sheets copied the phone query by hand, and a check on their numbers alone let a copy drift, so Ryan approved `postcss-custom-media` and `@csstools/postcss-global-data` on 2026-12-05.
- spacing.css defines the custom media and never reads one in a rule of its own. A value that changes at a query, such as `--page-inset`, changes in `BasePage.css`. `scripts/__tests__/customMedia.spec.mjs` holds it. Why: once a rule in spacing.css reads a custom media, the build copies that rule into every sheet. Naming `--narrow-window` did it to the `--page-inset` rule on a branch and added 8 KB to the site's style sheet, and no lint or spec failed (the lead, 2026-12-20).
- A script and a `media` attribute can't read a custom media, so `phoneQuery.ts` and the Practice drawings' media strings repeat `--phone` and `--narrow-window`. `scripts/__tests__/phone-query.spec.mjs` holds them to spacing.css.

## Type and prose

- The site's bold is 600 everywhere, through the `bold` modifier in `src/styles/typography.css`, and the frame's sheets declare no font. Why: one weight in one place. A sheet that writes its own weight or size drifts from the rest, and a change to the type scale has to reach every word.
- Prose reaches across the container it sits in. No width cap, a measure or any other, stops a paragraph partway across its part of the page. Where words sit beside code or a drawing, that column is their container and they fill it. Why: Ryan, 2026-10-04, "I do not want the text to just suddenly stop in a random part of the page".
- Text flows: explanatory prose has no line-length clamp, and each run takes the room its row gives it, as the recipe steps do. Look at the other demos before writing a layout rule, so every demo reads the same way.

## Touch

- Touch targets are 44px ([WCAG 2.5.5](https://www.w3.org/WAI/WCAG21/Understanding/target-size.html)), gated on `pointer: coarse`, never on width. Check both orientations. Why: a narrow window on a desktop has a mouse, and a wide tablet has a finger.
- A target in a sentence, a link or a word that opens something such as a term, is the one exception: its size is the line's, as [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) allows. On a coarse pointer, a paragraph that holds a term sets its lines 24px apart, and a paragraph with links alone keeps its lines. Why: Lighthouse's target-size audit passes a link in a sentence, but flagged a term until its lines sat 24px apart (the designer, 2026-11-17, on #509).

## Motion

- CSS owns all motion, and script only sets state. Every fold moves by transition, never animation. Why: a transition turns around from wherever it is when the reader presses again midway, and an animation plays out on its own clock.
- Motion moves only what the GPU composites: `transform`, `translate`, `rotate`, `scale`, `opacity` and `filter`. stylelint's `chosen/compositor-motion` refuses a transition or a keyframe on anything else, `all` included. The discrete flips that let an element animate out (`visibility`, `content-visibility`, `display`, `overlay`) are allowed, since they change once and do not move. Why: Ryan, 2026-11-07, "motion should also be restricted to the properties that take advantage of the gpu". Four motions are excepted, and no others:
  - A grid track, `grid-template-rows` or `grid-template-columns`, opening from 0, as 0fr or a 0px length, or closing back to it (the lead, 2026-12-03, on #790). The open track is 1fr for a fold and may be any fr size. A track that closes to 0px may open to a length, since a browser can't slide between a length and an fr size (the lead, 2026-12-19, on #1015). On an upright tablet the chess board's track slides between two lengths as the details hide, since the board is there at both ends (the lead, 2026-12-19). The lint lets any grid track move, and the review checks that one end of any other is 0.
  - A fold's height, `block-size` on `::details-content`, in `src/styles/reset.css` alone. It slides to `auto` where the browser supports `interpolate-size`, and opens and shuts at once elsewhere. Why: Ryan, 2026-11-15, "I like the graceful degradation, and it puts the onus on the browser to implement the behavior".
  - The Accordions tab's old-way exhibits, the known-height builds, `MeasuredPanel` and the plain fold's script, which slide a height because that slide is what they show (Ryan, 2026-11-08). Their sheet is listed in `motionWithAReason` in `stylelint.config.cjs`, and nothing else is added.
  - The step choosers' dark highlight, which slides its anchored `inset` from one chosen pill to the next, on the `::before` in `PillGlider.css` alone, since no transform can measure the distance between two anchors (Ryan, 2026-11-27). Firefox moves it at once.
- Reduced motion is honored once, in the reset, and then every fold opens at once. stylelint's `chosen/reduced-motion-once` refuses anything under reduced motion that sets or stops a transition, an animation or a scroll behavior anywhere else, apart from a delay. Why: one block, which no component can forget ([WCAG 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html)).
- A duration or delay is named once in `src/styles/timing.css`, for the motion it times, and read by `var()`, so a change of pace is one line. stylelint's `chosen/duration-token` refuses a time written anywhere else in a style sheet under `src`, apart from no time at all (`0s`) and the reset's block for a reader who asks for less motion. A sample carved from a sheet shows the timing.css line it reads; a listing written out for the reader to build, as the charts' Draw the chart part is, writes the time the reader would, and the review holds samples, since the lint reads only style sheets. The old-way exhibits' sheet, on `motionWithAReason`, keeps the times it shows.
- The reset zeroes durations, not delays. A delay that only times a slide is zeroed beside that slide, as the banners and the step choosers do. A delay that matters with no motion stays, such as the charts' drag copy, which waits 50ms so the browser draws the chart whole (the lead, 2026-11-27, on #708).

## Browsers

- A sheet uses only what the current browsers support, desktop and phone: the list `supportedBrowsers` in `stylelint.config.cjs` names, with the reason for its Android entries beside them. stylelint's `plugin/no-unsupported-browser-features` checks every sheet against caniuse's data through doiuse. Why: Ryan, 2026-11-27, "add the stylelint browser support check".
- The versions are read from the `caniuse-lite` locked in `package-lock.json`, so bumping the lock can turn the lint red on a pull request that touched no CSS.
- Partial support is reported too, since passing it can hide a missing feature in the same rule.
- A feature goes in `unneededWhereUnsupported` only when the browser that lacks it has no use for it, such as a cursor on a phone, and in `missingOnlyInPartsUnused` only when the part a browser lacks is one the site never uses. Each list says why beside each entry. An entry in the second list is read again whenever a sheet first writes another part of its feature, since the lint stays quiet about that part, and a version named in a reason is read again when the lock moves.
- doiuse reads only the features in `node_modules/doiuse/data/features`. It passes every other unread, among them anchor positioning and `position-try-fallbacks`, `@starting-style`, `interpolate-size`, `field-sizing`, `text-wrap`, `@property`, `color-mix()` and `:user-invalid`. WebStorm's "Property is incompatible with selected browsers" inspection, set to the same versions in each clone, reads MDN's data, and a new feature is still checked on caniuse by hand before it is used.
- The browserslist in `package.json` stays `defaults`, for autoprefixer.

## Diagrams

- A diagram grows to its desktop size and no further, sits in the middle of a wider column, which centers it, and shrinks to a phone's column with its words held at caption size. Its lines stay hairlines through [vector-effect](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/vector-effect). Why: stretched to their column, a label read 27px on an upright iPad and 11px on a phone (#29). Capped at the drawing's own 320px, they read too small on a desktop, so Ryan set the cap at the desktop size.
- Lettering that is part of the picture, not words to read, shrinks with it: the source printed on the home drawing's slab, and the Record's small plates. Why: Ryan, 2026-11-19, of the slab, "it should look like html, just smaller".
- The home drawing's two calls letter at 7px, well below caption size, and start where their event word starts, so they read as supporting words (Ryan, 2026-11-20 and 2026-11-21).
