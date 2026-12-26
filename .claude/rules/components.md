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
- What came of something the reader did is state, even when one component shows it: a request in progress, a copy that worked, an answer that was refused. Its context is a folder beside the component, with the union, the reducer, the provider and the hook, as `Games/Chess/removal` is. A tutorial's sample may keep its state where the reader would, because the tab shows the hook as the reader would first write it, before it teaches a reducer (the lead, 2026-12-25, on #1090); such a file is on `stateWithAReason`, with its reason beside it.
- A component may hold only what its own element reports about itself: an image that has loaded, a measured size, where the focus is (the lead, 2026-12-19, on #1024).
- State that changes together is one reducer: one state type, named actions, one set of transitions. The context's provider holds it through `useReducer`, or through a store from `@components/store` when middleware has to act after a change, as `DragSortableTable`, Market and Users do. ESLint's `components/state-in-a-reducer` refuses a `useState` that hands back a setter, imported from React, reached through React by an import, a `const` alias or destructuring, so state that changes has a reducer; any route it doesn't follow, such as optional chaining (`React?.useState`), an alias declared below its use, or a `useState` re-exported through a module of our own, kept in an object or handed to a helper, is the review's; `useState` keeps only a value made once, such as a store. A file whose state an element reports about itself, the line above, is listed in `stateWithAReason` in `eslint.config.cjs` with its reason.
- Every reader choice on a page lives in the address. It is read through the context's hook over the address, such as `useControls` or `useGallery`, and never copied into state.
- Five exceptions. One is a table's arrangement. The market store owns the column order, row order and sort, and the table's own store owns the column shares, because a move, a sort or a drag redraws from them in the same render. The address keeps where they landed, written once per landing, and gives it back when the reader arrives. In the react world a sort writes the address first and the store takes it from there; in the vanilla frame the store takes the sort first and the page writes the address (#882, #898, #903, #915).
- The second is the move shown in a finished chess game. The game holds it, and the address is written once the player has stopped on a move. Why: WebKit throws at the 101st `history.replaceState` in 10 seconds, and stepping through a long game passes that (the lead, 2026-12-19, on #1006).
- The third is an amount typed for a chess clock. New game holds it while the player types, and the address is written once they stop or leave the field, for the same reason (the lead, 2026-12-20, on #1040).
- The fourth is a friend's name typed on New game, held and written the same way (the lead, 2026-12-20, on #1054).
- The fifth is the text typed in the friends search, held while the player types and written to the address once they stop, for the same WebKit limit (the lead, 2026-12-20, on #1056).
- A link keeps the reader's whole address, even from a page that has crashed. It goes through `CarriedLink`, or `CarriedNavLink` where it marks the page the reader is on, and ESLint refuses react-router's own elsewhere. A link that leaves a name behind passes it in `leaving`, and its `to` names only what the link itself sets: the path, with the choices and the fragment it opens, as "Replay" and "Start a game" do (the lead, 2026-12-19, on #1006). On a crashed page, the rail's link to that page opens the section's first tab, so the reader can always leave.

## The page and refs

- No `document` or `window` in React code. `.claude/rules/modules.md` says how code that needs the page takes it.
- A component that needs its element uses the platform's declarative attribute first: `commandfor` and `command`, `popover`, `autofocus`, a fragment link and `:target`.
- A `useRef` is allowed only (1) to hold a `dialog` shown as a modal, to show it with `showModal()` or to close it when the page removes it, (2) to read the element's own details, such as its measured size, when nothing else gives them, such as an event, (3) to show a popover the site raises with no invoker, by `showPopover()`, or (4) to show a `dialog` that is not modal, by `show()`, where a tutorial's sample calls it, so the page runs what the sample shows. A behavior that fits none is dropped, never rebuilt with a lookup by id.
- ESLint refuses `useRef` in `src` except in the files listed in `refsWithAReason` in `eslint.config.cjs` and in specs and their support. A file joins the list in the commit that adds its `useRef`, and the commit says which of the four reasons it is. A callback ref is a function the lint doesn't read, so it needs no place on the list; the review holds it to the same four reasons. `createRef` and `forwardRef` are never used: the lint lets them pass in a listed file and in specs and their support, so the review holds them there. A value kept between renders is state.
- A dialog the site shows, not modal, on its own account is a `popover` opened by `command`, with no ref.
- An element an event hands over, `event.currentTarget`, needs no ref, and neither does what a walk from it reaches among the component's own parts, such as a removed row moving focus to the next row's link. The walk goes no higher than the component's own root:
  - `closest()` takes a selector that one of the component's own parts around the element always answers, since it climbs past the component when nothing nearer matches. A test of what was pressed, `closest('a')` on the event's `target`, is fine.
  - `popoverTargetElement` counts only when its target is one of the component's own parts.
  - `ownerDocument`, `getRootNode()`, an event's `view`, and a lookup by id or by a selector that reads the whole page are never used. `page/no-page-globals` refuses the first two, and the reviewer reads for the rest.

## What a view reads

- A `Maybe` or a `Result` that a view reads is kept inside an object named for its context, whose methods delegate to it and read as a sentence: `useAddressedDemo().whenShown(demo => <Header …/>)` in `src/pages/Demos/route.tsx`. JSX never writes `.map(...).orNull()` or `either(..., () => null)`. Why: Ryan, 2026-12-04, "the maybe or the result is the abstraction and the domain is the wrapper we want".
- An array's `.map` draws a list, and each item keeps its `key`. Never add a `key` to a `Maybe`'s `.map` to quiet `jsx-key`: it is the sign of a missing domain object. A key that keeps an element's identity among its siblings, as TabPager's do, stays on the element the domain object returns.

## Pages

- Every page is a lazy route whose module exports the page as `Room`, and the whole page is in the document a reader gets. No part is written as an empty block for script to fill. The pre-render loads the route and waits for every part before it draws, and the client loads the route before it hydrates. Why: an empty block is an empty page without script, and Lighthouse read its arrival as a layout shift of 0.226 (#243). A page whose code had not loaded when React hydrated failed with React error #418.
