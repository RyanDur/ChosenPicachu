---
paths:
  - "src/**/*.tsx"
  - "src/**/use[A-Z]*.ts"
  - "src/routes.ts"
---
# Components

How things respond is the Dynamic interaction concern, `src/pages/Practice/behavior/BehaviorPractice.tsx`. The review holds a component to it. A file that breaks a rule here comes into line when a commit touches it.

## What a component is

- A component holds behavior, state or data the platform's elements don't: a hook, a context, content worked out from data, or several elements that act together. Why: Ryan, 2026-11-29, "I do not like when an abstrction in react is a component that is just html and css. new elements are for behavior that doesn't exist". A titled part of one long page may have a file of its own, such as `Practice/presentation/WhereARuleLives.tsx`: it takes no props and is used once, so it is that page's content and not a new element.
- An element with fixed attributes and a class list is not a component, and neither is a library control such as `Link` dressed that way. Write the plain element where it is used. A look two places share is one class-list constant, alone in its own `.ts` file, with a name ending in `Look` so the class gate reads it. A look shared in CSS is a need word in `src/styles`; there are no CSS mixins.
- A base element that evens out a browser difference is a component, such as a button that writes the tab stop Safari's plain Tab needs. It takes exactly the interface of the element it wraps, and its fixes are defaults written before the spread, so a caller can override each one. It is for demo controls only: the frame, nav and prose keep plain buttons and links.
- A function that returns JSX is a component, a spec's helpers included. It is named in PascalCase, typed `FC` or `FC<Props>`, and rendered as `<TabHeader topic={topic}/>`, never called or handed to `.map` by name. ESLint's `components/rendered-as-jsx` refuses the call. Why: React sees a called function as part of its caller, so any hook in it runs as the caller's.
- Children are typed with `PropsWithChildren<Props>`. ESLint refuses a `children` key in a type.

## Props

- A component takes what an element takes: attributes, such as a class name, an id, a label or `disabled`, its children, and the handlers an element would fire. Why: Ryan, 2026-11-07, "I think you geve a component what you would give an element. and state is owned by context".
- No prop carries state down or a setter up, and a component never receives a prop only to give it to the component inside it. The component that needs a value reads it from the address or from its context's hook. ESLint's `components/no-forwarded-props` catches a prop given on whole and a full spread; the reviewer reads the rest, such as a prop given on indexed, combined or under an attribute's name.
- A component that wraps one control and adds behavior to it may spread the rest of that control's attributes onto it.

## State

- State is owned by a context. A component reads it from the context's hook and changes it by dispatching to that context.
- What came of something the reader did is state, even when one component shows it: a request in progress, a copy that worked, an answer that was refused. Its context is a folder beside the component, with the union, the reducer, the provider and the hook, as `Games/Chess/removal` is.
- A component may hold only what its own element reports about itself: an image that has loaded, a measured size, where the focus is (the lead, 2026-12-19, on #1024).
- State that changes together is one reducer: one state type, named actions, one set of transitions. The context's provider holds it through `useReducer`, or through a store from `@components/store` when middleware has to act after a change, as `DragSortableTable`, Market and Users do. Three or more `useState` calls in a file are a sign of a missing reducer.
- Every reader choice on a page lives in the address. It is read through the context's hook over the address, such as `useControls` or `useGallery`, and never copied into state.
- Six exceptions. One is a table's arrangement. The market store owns the column order, row order and sort, and the table's own store owns the column shares, because a move, a sort or a drag redraws from them in the same render. The address keeps where they landed, written once per landing, and gives it back when the reader arrives. In the react world a sort writes the address first and the store takes it from there; in the vanilla frame the store takes the sort first and the page writes the address (#882, #898, #903, #915).
- The second is the move shown in a finished chess game. The game holds it, and the address is written once the player has stopped on a move. Why: WebKit throws at the 101st `history.replaceState` in 10 seconds, and stepping through a long game passes that (the lead, 2026-12-19, on #1006).
- The third is an amount typed for a chess clock. New game holds it while the player types, and the address is written once they stop or leave the field, for the same reason (the lead, 2026-12-20, on #1040).
- The fourth is a friend's name typed on New game, held and written the same way (the lead, 2026-12-20, on #1054).
- The fifth is the text typed in the friends search, held while the player types and written to the address once they stop, for the same WebKit limit (the lead, 2026-12-20, on #1056).
- The sixth is the chart desk's order while a chart is carried. The travel holds it, and the address takes it once, at the drop, because the router's navigate is async: a desk drawn from the address trails the drag, and a swap in that gap pushed the wrong neighbor or left the address a seat behind (the lead, 2026-12-26, on #1111).
- A link keeps the reader's whole address, even from a page that has crashed. It goes through `CarriedLink`, or `CarriedNavLink` where it marks the page the reader is on, and ESLint refuses react-router's own elsewhere. A link that leaves a name behind passes it in `leaving`, and its `to` names only what the link itself sets: the path, with the choices and the fragment it opens, as "Replay" and "Start a game" do (the lead, 2026-12-19, on #1006). On a crashed page, the rail's link to that page opens the section's first tab, so the reader can always leave.

## The page and refs

- No `document` or `window` in React code. `.claude/rules/modules.md` says how code that needs the page takes it.
- A component that needs its element uses the platform's declarative attribute first: `commandfor` and `command`, `popover`, `autofocus`, a fragment link and `:target`.
- A `useRef` is allowed only (1) to hold a `dialog` shown as a modal, to show it with `showModal()` or to close it when the page removes it, (2) to read the element's own details, such as its measured size, when nothing else gives them, such as an event, (3) to show or hide a popover that no attribute opens in every browser, by `showPopover()`, `hidePopover()` or `togglePopover()`, or (4) to show a `dialog` that is not modal, by `show()`, where a tutorial's sample calls it, so the page runs what the sample shows. A behavior that fits none is dropped, never rebuilt with a lookup by id.
- ESLint refuses `useRef` in `src` except in the files listed in `refsWithAReason` in `eslint.config.cjs` and in specs and their support. A file joins the list in the commit that adds its `useRef`, and the commit says which of the four reasons it is. A callback ref is a function the lint doesn't read, so it needs no place on the list; the review holds it to the same four reasons, or to a heading or a region that takes the focus (below). `createRef` and `forwardRef` are never used: the lint lets them pass in a listed file and in specs and their support, so the review holds them there. A value kept between renders is state.
- A dialog the site shows, not modal, on its own account is a `popover` opened by `command`, with no ref.
- When a change underneath takes away the control that held the focus, the focus goes to a named heading of the part it was in, as the Boards heading takes it after a removal (`KeptBoards.tsx`, which keeps the heading by a callback ref, since React gives `autoFocus` only to a button or a field), so it never drops to the body (WCAG 2.4.3). A draw offer goes once it is answered, and its answers give the focus to the game's named region, kept the same way in the game's context (`DrawOffer.tsx`). The moves list brings the current move into view only when it is hidden. The focus is handed through a handler, state or an allowed ref, never a lookup, with `preventScroll` where the page must not move (the lead, for Ryan, 2026-12-26, on #1104). The chat's and Play's headings still get theirs by a lookup, owed on `owedReactLookups` in `eslint.config.cjs`.
- An element an event hands over, `event.currentTarget`, needs no ref, and it is the only element a handler holds without one; its `popoverTargetElement` counts too when that target is one of the component's own parts. No lookup or walk reaches another element, but in a file on `lookupsWithAReason` for the reason beside it: not a lookup or a walk such as `querySelector`, `closest`, `parentElement` or a sibling (`elements/no-lookups-in-react`, whose `lookups` and `walks` in `scripts/lint/elements.mjs` hold the whole list), and not `ownerDocument` or `getRootNode()` (`page/no-page-globals`), nor an event's `view`, `target` or `relatedTarget` or the page's `activeElement` taken as an element to act on (the review, `.claude/rules/markup.md`). Comparing `target` with `currentTarget`, to tell an event on the element itself from one on a part inside it, reads no other element and is fine. Asking what kind of element `target` is (`target instanceof HTMLAnchorElement`), to tell a press on a link from one elsewhere, also reads no other element and is fine (the lead, 2026-12-26, on #1107). Another element comes from state or context, or from a ref under the reasons above. Why: Ryan, 2026-12-25, "we should not have to use dom methods in react elements".

## What a view reads

- A `Maybe` or a `Result` that a view reads is kept inside an object named for its context, whose methods delegate to it and read as a sentence: `useAddressedDemo().whenShown(demo => <Header …/>)` in `src/pages/Demos/route.tsx`. JSX never writes `.map(...).orNull()` or `either(..., () => null)`. Why: Ryan, 2026-12-04, "the maybe or the result is the abstraction and the domain is the wrapper we want".
- An array's `.map` draws a list, and each item keeps its `key`. Never add a `key` to a `Maybe`'s `.map` to quiet `jsx-key`: it is the sign of a missing domain object. A key that keeps an element's identity among its siblings, as TabPager's do, stays on the element the domain object returns.

## Pages

- Every page is a lazy route whose module exports the page as `Room`, and the whole page is in the document a reader gets. No part is written as an empty block for script to fill. The pre-render loads the route and waits for every part before it draws, and the client loads the route before it hydrates. Why: an empty block is an empty page without script, and Lighthouse read its arrival as a layout shift of 0.226 (#243). A page whose code had not loaded when React hydrated failed with React error #418.
