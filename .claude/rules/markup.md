---
paths:
  - "src/**/*.tsx"
  - "src/**/*.html"
  - "src/**/{Vanilla,Plain}/**/*.ts"
  - "src/page/**/*.ts"
---
# Markup and the frame

What things are is the Structure concern, `src/pages/Practice/structure/StructurePractice.tsx`. The review holds markup to it.

## Elements

- Markup is form and HTML5 elements only, each one the element that says what it is: `dialog`, `form`, `fieldset`, `label`, `textarea`, `input`, `output`, `button`, `hgroup`, `section` and the rest. Why: the element is the meaning a screen reader announces, and it brings its role, states and keys with it, so ARIA comes last ([the first rule of ARIA](https://www.w3.org/TR/using-aria/)).
- A `div` is the very last resort, in any page, exhibit, frame or plain-script build, and it is never there for layout: a grid on the parent places its own children, and `subgrid` lines up a child's parts with it. Where a part's look or a sticky panel needs a wrapper of its own, it is an unnamed `section`. So is a pair or a row that has to wrap as one inside a grid's cell, such as a kept game's "Continue" and "Remove", since a grid's columns can't wrap when a reader enlarges the text (the lead, 2026-12-19, on #1007). A div stays only where no element means the part. The commit that writes a div names the elements it ruled out, and an existing div that an element or a grid can replace goes when a commit touches its file. ESLint's no-div rule excuses only the accordions tab's known-height builds, in `oldWayExhibits`, because they show how a fold was built before the platform could, so no other file joins that list. Why: Ryan, 2026-11-08, "div should be a last resort, but I really the very last resort".
- A `section` that is a part of the page is named by its heading through `aria-labelledby`, or by an `aria-label` where it has no heading. A `section` that only carries a part's look or a sticky panel inside it may go unnamed and without a heading, and so may one with a role no element has, such as the banners' `alert`. Why: a heading gives a section no name, and an unnamed section is no landmark, so it adds no noise ([HTML-AAM, section](https://www.w3.org/TR/html-aam-1.0/#el-section)).
- A group of controls is a `fieldset` with a `legend`. The legend is off screen unless the design draws it as a caption or title ([WCAG technique H71](https://www.w3.org/WAI/WCAG21/Techniques/html/H71)).
- No `footer` inside a dialog: it would be a second landmark.
- An element no sheet styles wears no noun: its tag and its text say what it is. How a class is chosen is in `.claude/rules/styles.md`; read it before writing a `className`.
- A plain script finds an element by a data attribute named for the behavior, such as `data-drag-sortable`, or by its element, such as `thead`, never by its class; React code finds no element by a selector at all, and takes it from its own handler, its state or a ref under `.claude/rules/components.md`'s reasons, so a data attribute never carries a React behavior; a plain-script build may also find one by its id, while a component never looks one up by id (`.claude/rules/components.md`). ESLint's `elements/no-lookups-in-react` refuses a lookup (such as `querySelector`, `closest`, `matches`, `getElementBy…`, `elementFromPoint` or a form field by `namedItem`) and a walk to another element (such as `parentElement`, a sibling, a first or last child, or a table's head or bodies; `lookups` and `walks` in `scripts/lint/elements.mjs` hold the whole list), a lookup when it is called as a member and a walk when it is read as a member or taken out by destructuring, anywhere in `src` but the plain-script builds, in a component and in every module a component uses alike, while `.rows`, `.cells`, `.children`, `.list`, `.labels`, `.control`, a field's `.form`, a form's `.elements`, an event's `target` and `relatedTarget`, the page's `activeElement`, `body`, `head`, `documentElement`, `scrollingElement` and `forms`, a select's `options`, an XPath `evaluate`, and a lookup taken out by destructuring or handed on uncalled (`matches` is also a media query's answer), share their names with our own data or reach the page another way, so the review holds those; and `elements/no-class-lookups` refuses a written class selector given to `querySelector`, `querySelectorAll`, `closest` or `matches`, and `classList.contains` and `getElementsByClassName`; a selector kept in a constant or built by a tag such as `String.raw`, a lookup called through `call` or `apply`, and a class read from `className` or from a `classList` taken out of its element, are beyond it, so the review holds those. `classLookupsWithAReason` in `eslint.config.cjs` lists the files that keep one, each with its reason, and while its pass runs the class lint also passes the files on `owedClassLookups`, and the lookup lint those on `owedReactLookups`; `lookupsWithAReason` lists the files that keep a lookup or a walk, each with its reason. Why: the Structure tab, "A data attribute attaches behavior, a class dresses, and an id locates".

## The platform first

- `details` and `popover` come before script, and script is the enhancement, so a failure leaves a working page. Why: what the browser does can't break when the script doesn't load, and it comes with keys and announcements ([progressive enhancement](https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement)).
- The browser leaves an open popover open through Back and Forward, and leaves a phone's popover open once the view is wider than a phone's, so each popover's `onBeforeToggle` closes it with a handler from `usePopoverClosing`, which takes the popover from the event. ESLint's `elements/popover-closes-with-history` refuses an element whose `popover` is not "manual" and that has no `onBeforeToggle` and no spread that could carry one. `onBeforeToggle` fires before the popover shows, so a Back right after it still finds the handler. `Menu` brings its own.
- A feature every major browser has shipped, such as [invoker commands](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API), gets no fallback. Why: Ryan, 2026-11-08, "I am not concerned about older browsers".

## Keys

- Every gesture has a keyboard twin, in the order the eye reads: one order for the eye and the screen reader. Why: a drag with no keys shuts out anyone without a mouse ([WCAG 2.1.1](https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html)), and focus that jumps against the reading order loses the reader ([WCAG 2.4.3](https://www.w3.org/WAI/WCAG21/Understanding/focus-order.html)).

## The frame

- Anything the frame owns (rail, header, footer, dialogs, controls) is dressed from the frame's own words:
  - `backdrop` for the ground, and `field` bars parted by the `--base` gap, which is the only empty space a reader sees. Parts fill their cells edge to edge.
  - `bare card` for an input, under a bold `field` label bar. The `card` is only its ground. A frame `select` goes without `bare`, so it keeps its native border and arrow, the one bordered input the frame has.
  - `path attentive field reachable` for a bar with a word, and `icon-button borderless field attentive reachable` for an icon.
  - `hairline-outline` for a secondary, and `alarm-ink` for a refusal.
- The frame never wears an exhibit's dress: `card rounded-corners lifted`, filled buttons, or bordered inputs other than that `select`. Why: when it does, a reader can no longer tell the site from what it shows. With one vocabulary, a new control is dressed by naming its needs, not by writing new rules.
- A primary button is the site's inverted bar, `--field-inverse` with the `--field` word. Every state is drawn: approach on hover and focus, the `--ring` on focus-visible, `--press-glow` on active, and `--smoke` or `--ink-muted` when disabled, with no hover. Why: a state that isn't drawn is a state the reader can't see ([WCAG 2.4.7](https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html)).

## Forms and modals

- Enter submits, Shift+Enter makes a new line in a textarea, an empty field is refused in the platform's own words, the phone keyboard's key reads "send" ([enterkeyhint](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/enterkeyhint)), and the contact field offers the reader's email. Why: a reader's hands expect these from every other form, and the browser translates its own refusal. Errors follow [GOV.UK's validation pattern](https://design-system.service.gov.uk/patterns/validation/).
- A modal fits the view and never scrolls. On a phone it fills the view, laid out for upright and sideways, and the field is the part that grows. A modal with no field, such as a question with two buttons, stays a small centered card. Why: a modal that scrolls hides its own buttons, and a phone's keyboard takes half the view already.
- The reset leaves the browser's dialog positioning and backdrop alone, and zeroes only its padding and border. Why: the browser's [dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog) already centers itself, dims the page and traps focus, so the reset takes away only what the design replaces.
