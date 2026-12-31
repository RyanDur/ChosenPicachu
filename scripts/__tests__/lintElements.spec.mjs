import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {elements} from '../lint/elements/index.mjs';

const tester = new RuleTester({languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}}});
const typed = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {parserOpts: {plugins: ['typescript']}}}
}});
const typedMarkup = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {parserOpts: {plugins: ['typescript', 'jsx']}}}
}});

tester.run('no-div', elements.rules['no-div'], {
  valid: [
    {name: 'should accept an element that says what it is', code: 'export const s = <section aria-label="steps"><p>one</p></section>;'},
    {name: 'should accept a component whose name holds the word', code: 'export const d = <Divider/>;'}
  ],
  invalid: [
    {name: 'should refuse a div', code: 'export const d = <div/>;', errors: [{messageId: 'meaningless'}]},
    {name: 'should refuse a div that wraps other elements', code: 'export const d = <div><p>one</p></div>;', errors: [{messageId: 'meaningless'}]}
  ]
});

tester.run('step-opens-with-its-heading', elements.rules['step-opens-with-its-heading'], {
  valid: [
    {name: 'should accept a step whose first part is its heading', code: 'export const s = <Step>\n  <StepHeading title="Lift"/>\n  <StepWords/>\n</Step>;'},
    {name: 'should accept a step whose heading holds a dial', code: 'export const s = <Step id="lift"><StepHeading title="Lift"><Dial/></StepHeading><StepCode/></Step>;'},
    {name: 'should leave other elements alone', code: 'export const s = <Steps><Step><StepHeading title="Lift"/></Step></Steps>;'}
  ],
  invalid: [
    {name: 'should refuse a step with no heading', code: 'export const s = <Step><StepWords/></Step>;', errors: [{messageId: 'unheaded'}]},
    {name: 'should refuse a step whose heading comes after its words', code: 'export const s = <Step><StepWords/><StepHeading title="Lift"/></Step>;', errors: [{messageId: 'unheaded'}]},
    {name: 'should refuse a step that opens with words before its heading', code: 'export const s = <Step>lift<StepHeading title="Lift"/></Step>;', errors: [{messageId: 'unheaded'}]},
    {name: 'should refuse an empty step', code: 'export const s = <Step/>;', errors: [{messageId: 'unheaded'}]}
  ]
});

tester.run('fieldset-opens-with-its-legend', elements.rules['fieldset-opens-with-its-legend'], {
  valid: [
    {name: 'should accept a fieldset whose first part is its legend', code: 'export const f = <fieldset>\n  <legend>Size</legend>\n  <input/>\n</fieldset>;'},
    {name: 'should accept a legend that a comment comes before', code: 'export const f = <fieldset>\n  {/* the sizes the maker cuts */}\n  <legend>Size</legend>\n</fieldset>;'}
  ],
  invalid: [
    {name: 'should refuse a fieldset with no legend', code: 'export const f = <fieldset><input/></fieldset>;', errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse a fieldset whose legend comes after another part', code: 'export const f = <fieldset><input/><legend>Size</legend></fieldset>;', errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse a fieldset named only by the legend of a fieldset inside it', code: 'export const f = <fieldset><fieldset><legend>Home</legend></fieldset></fieldset>;', errors: [{messageId: 'unnamed'}]}
  ]
});

tester.run('no-footer-in-a-dialog', elements.rules['no-footer-in-a-dialog'], {
  valid: [
    {name: 'should accept a footer outside a dialog', code: 'export const f = <section><footer>notes</footer></section>;'}
  ],
  invalid: [
    {name: 'should refuse a footer inside a dialog', code: 'export const d = <dialog><form><footer/></form></dialog>;', errors: [{messageId: 'landmark'}]},
    {name: 'should refuse a footer inside a Modal', code: 'export const d = <Modal><form><footer/></form></Modal>;', errors: [{messageId: 'landmark'}]}
  ]
});

tester.run('no-class-lookups', elements.rules['no-class-lookups'], {
  valid: [
    {name: 'should allow a conditional between two data attributes', code: "el.querySelector(on ? '[data-a]' : '[data-b]');"},
    {name: 'should accept a lookup by a data attribute', code: "document.querySelectorAll('table[data-drag-sortable]');"},
    {name: 'should accept a lookup by an element', code: "list.querySelectorAll('tbody button');"},
    {name: 'should accept a lookup by an id', code: "page.document.querySelector('#site-nav');"},
    {name: 'should accept a state the platform names', code: "popover.matches(':popover-open');"},
    {name: 'should accept a number in a selector', code: "row.closest('[data-at=\"1.5\"]');"},
    {name: 'should accept a lookup built from a name the script holds', code: 'table.querySelector(selector);'},
    {name: 'should accept a dot inside an attribute value', code: "row.closest('[title=\"a, .b\"]');"},
    {name: 'should accept an unquoted number in an attribute value', code: "row.closest('[data-at=.5]');"},
    {name: 'should accept an attribute whose name begins with class', code: "a.closest('[class-x]');"},
    {name: 'should accept a value named at ${} inside an attribute', code: 'a.closest(`[data-at="${v}"]`);'},
    {name: 'should accept an attribute put together with +', code: "a.closest('[data-at=' + v + ']');"},
    {name: 'should accept the word class inside a quoted value', code: "a.closest('[title=\"[class]\"]');"},
    {name: 'should accept a bracket and a dot inside a quoted value', code: "a.closest('[title=\"a].b\"]');"},
    {name: 'should accept an escaped dot in an id', code: "a.closest('#a\\\\.b');"}
  ],
  invalid: [
    {name: 'should refuse a class in either branch of a conditional selector', code: "el.querySelector(on ? '.a' : '[data-b]');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class behind a nullish fallback', code: "el.querySelector(chosen ?? '.x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class given inside a template expression', code: "el.querySelector(`${'.x'} td`);", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class selector given to an optional chain in parentheses', code: "(el?.closest)('.x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse querySelector by a class', code: "card.querySelector('.chat-log');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse querySelectorAll by a class after a combinator', code: "group.querySelectorAll(':scope > .dial-row');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse closest by one class of a list', code: "pressed.closest('[data-x], .move-arrow');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse matches by a class inside :not()', code: "cell.matches(':not(.carried)');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class in a template', code: 'card.querySelector(`.${name} .chat-log`);', errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class right after an element', code: "list.querySelector('section .moves');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class right after a tag', code: "list.querySelector('th.moves-head');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class right after an attribute', code: "row.querySelector('[data-x].on');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class attribute selector', code: "row.querySelector('[class~=a]');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class that starts with two hyphens', code: "row.querySelector('.--x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class that starts with an escape', code: "row.querySelector('.\\\\31 x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a lookup whose call is written in brackets', code: "row['querySelector']('.x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class named at ${}', code: 'row.querySelector(`.${name}`);', errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class named at ${} after a tag', code: 'row.querySelector(`${tag}.${name}`);', errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class put together with +', code: "row.querySelector('.' + name);", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse classList.contains', code: "cell.classList.contains('carried');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse getElementsByClassName', code: "document.getElementsByClassName('chat-log');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse classList written in brackets', code: "el['classList'].contains('x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a lookup whose call is a template in brackets', code: 'row[`querySelector`](\'.x\');', errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class that opens with a letter past ASCII', code: "row.querySelector('.é');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class after an escaped backslash', code: "a.closest('#a\\\\\\\\.x');", errors: [{messageId: 'byClass'}]}
  ]
});

tester.run('no-lookups-in-react', elements.rules['no-lookups-in-react'], {
  valid: [
    {name: 'should accept the element a handler hands over', code: 'const opens = ({currentTarget}) => currentTarget.showPopover();'},
    {name: 'should accept a media query that matches', code: 'const isPhone = page.matchMedia(query).matches;'},
    {name: 'should accept a component\'s children', code: 'const Card = props => props.children;'},
    {name: 'should accept a ref\'s own element', code: 'maybe(ref.current).map(list => list.scrollTo(top));'}
  ],
  invalid: [
    {name: 'should refuse a lookup through an optional chain in parentheses', code: "(el?.querySelector)('h3');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse querySelector', code: "card.querySelector('h3');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse querySelectorAll', code: "body.querySelectorAll('button');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse closest', code: "list.closest('[data-x]');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse matches', code: "list.matches(':popover-open');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse getElementById', code: "page.document.getElementById('x');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse getElementsByTagName', code: "form.getElementsByTagName('input');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse getElementsByName', code: "page.document.getElementsByName('x');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a lookup written in brackets', code: "row['closest']('tr');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the parent element', code: 'const list = button.parentElement;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the parent node', code: 'const list = button.parentNode;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the first child', code: 'const text = panel.firstElementChild;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the last child', code: 'const text = panel.lastElementChild;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the next sibling', code: 'const popover = opener.nextElementSibling;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the sibling before', code: 'const label = field.previousElementSibling;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the offset parent', code: 'const box = cell.offsetParent;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a form field found by its name', code: "form.elements.namedItem('page');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the child nodes', code: 'const nodes = list.childNodes;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the first child node', code: 'const node = list.firstChild;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the last child node', code: 'const node = list.lastChild;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the next node', code: 'const node = item.nextSibling;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the node before', code: 'const node = item.previousSibling;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to a table\'s head', code: 'const head = table.tHead;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to a table\'s bodies', code: 'const body = table.tBodies[0];', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to a table\'s foot', code: 'const foot = table.tFoot;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk taken out by destructuring', code: 'const {parentElement} = button;', errors: [{messageId: 'lookup'}]},
    {
      name: 'should refuse a walk taken out of a handler\'s element',
      code: 'const moved = ({currentTarget: {nextElementSibling}}) => nextElementSibling;',
      errors: [{messageId: 'lookup'}]
    },
    {name: 'should refuse an element found at a point', code: 'document.elementFromPoint(x, y);', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse the elements found at a point', code: 'document.elementsFromPoint(x, y);', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a tree walker', code: 'document.createTreeWalker(root);', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a node iterator', code: 'document.createNodeIterator(root);', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a slot\'s assigned elements', code: 'slot.assignedElements();', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a slot\'s assigned nodes', code: 'slot.assignedNodes();', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to an element\'s slot', code: 'const slot = item.assignedSlot;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to an attribute\'s element', code: 'const owner = attribute.ownerElement;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse an event\'s composed path', code: 'event.composedPath();', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse the caret position at a point', code: 'document.caretPositionFromPoint(x, y);', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to a select\'s chosen options', code: 'const chosen = select.selectedOptions;', errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a walk to the element a button commands', code: 'const target = button.commandForElement;', errors: [{messageId: 'lookup'}]}
  ]
});

typed.run('no-class-lookups written in TypeScript', elements.rules['no-class-lookups'], {
  valid: [],
  invalid: [
    {name: 'should refuse classList.contains past a non-null mark', code: "el.classList!.contains('x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse classList.contains past an as', code: "(el.classList as DOMTokenList).contains('x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse classList.contains past a satisfies', code: "(el.classList satisfies DOMTokenList).contains('x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class selector past a non-null mark on the lookup', code: "el.querySelector!('.x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class selector past an as on the lookup', code: "(el.closest as any)('.x');", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class selector written with an as', code: "el.querySelector('.x' as string);", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class selector written with a non-null mark', code: "el.querySelector('.x'!);", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class selector written with a satisfies', code: "el.closest('.x' satisfies string);", errors: [{messageId: 'byClass'}]},
    {name: 'should refuse a class in a selector joined past an as', code: "el.querySelector(('.x' as string) + ' td');", errors: [{messageId: 'byClass'}]}
  ]
});

typed.run('no-lookups-in-react written in TypeScript', elements.rules['no-lookups-in-react'], {
  valid: [],
  invalid: [
    {name: 'should refuse a lookup past a non-null mark', code: "el.querySelector!('h3');", errors: [{messageId: 'lookup'}]},
    {name: 'should refuse a lookup past an as', code: "(el.closest as any)('h3');", errors: [{messageId: 'lookup'}]}
  ]
});

tester.run('popover-closes-with-history', elements.rules['popover-closes-with-history'], {
  valid: [
    {name: 'should accept an auto popover that closes on its toggle and is found open by its ref', code: 'export const m = <menu popover="auto" onBeforeToggle={closing.onBeforeToggle} ref={closing.ref}/>;'},
    {name: 'should accept a manual popover with no toggle handler', code: 'export const b = <section popover="manual"/>;'},
    {name: 'should leave Menu alone, which closes its own popover', code: 'export const m = <Menu popover="auto"/>;'},
    {name: 'should accept a manual popover written as an expression', code: "export const b = <section popover={'manual'}/>;"},
    {name: 'should accept props that open an auto popover, close it on its toggle and find it open by its ref', code: "export const shown = {popover: 'auto', onBeforeToggle: closing.onBeforeToggle, ref: closing.ref};"},
    {name: 'should accept props that open a manual popover with no toggle handler', code: "export const shown = {popover: 'manual'};"},
    {name: 'should leave alone a key named popover that holds no popover state', code: "export const told = {popover: {caption: 'The window'}};"},
    {name: 'should leave alone a key named popover that holds a list', code: "export const steps = {popover: ['opens', 'closes']};"},
    {name: 'should accept props that name the popover key as a string and open a manual popover', code: "export const shown = {'popover': 'manual'};"},
    {name: 'should leave alone a key a variable named popover holds', code: 'export const names = {[popover]: named};'},
    {name: 'should accept a manual popover written as a template with nothing in it', code: 'export const b = <section popover={`manual`}/>;'},
    {name: 'should accept props that open a manual popover written as a template with nothing in it', code: 'export const shown = {popover: `manual`};'}
  ],
  invalid: [
    {name: 'should refuse an auto popover with no toggle handler', code: 'export const m = <menu popover="auto"/>;', errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse a bare popover attribute, which is auto, with no toggle handler', code: 'export const m = <ul popover/>;', errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse an auto popover written as an expression with no toggle handler', code: "export const m = <menu popover={'auto'}/>;", errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse an auto popover beside a spread, which carries no toggle handler it names', code: 'export const m = <menu popover="auto" {...closing}/>;', errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse props that open an auto popover with no toggle handler', code: "export const shown = {id: 'shown', popover: 'auto'};", errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse props whose popover it cannot read, with no toggle handler', code: 'export const shown = {popover: kind};', errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse props that name the popover key as a string, with no toggle handler', code: "export const shown = {'popover': 'auto'};", errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse an auto popover on a component other than Menu, which closes no popover of its own', code: 'export const p = <Panel popover="auto"/>;', errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse an auto popover that closes on its toggle but has no ref to find it open before hydration', code: 'export const m = <menu popover="auto" onBeforeToggle={closing.onBeforeToggle}/>;', errors: [{messageId: 'unfound'}]},
    {name: 'should refuse props that open an auto popover and close it on its toggle but hold no ref to find it open before hydration', code: "export const shown = {popover: 'auto', onBeforeToggle: closing.onBeforeToggle};", errors: [{messageId: 'unfound'}]}
  ]
});

typedMarkup.run('popover-closes-with-history, written in TypeScript', elements.rules['popover-closes-with-history'], {
  valid: [
    {name: 'should accept a manual popover cast as a constant', code: "export const b = <section popover={'manual' as const}/>;"},
    {name: 'should accept a manual popover checked against a type', code: "export const b = <section popover={'manual' satisfies Kind}/>;"},
    {name: 'should accept props that open a manual popover cast as a constant', code: "export const shown = {popover: 'manual' as const};"},
    {name: 'should accept props that open a manual popover checked against a type', code: "export const shown = {popover: 'manual' satisfies Kind};"}
  ],
  invalid: [
    {name: 'should refuse an auto popover cast as a constant, with no toggle handler', code: "export const m = <menu popover={'auto' as const}/>;", errors: [{messageId: 'unclosed'}]},
    {name: 'should refuse props that open a popover from a template it cannot read, with no toggle handler', code: 'export const shown = {popover: `${kind}`};', errors: [{messageId: 'unclosed'}]}
  ]
});

tester.run('opens-through-modal-opener', elements.rules['opens-through-modal-opener'], {
  valid: [
    {name: 'should accept a ModalOpener', code: 'export const b = <ModalOpener commandfor="ask">Sign in</ModalOpener>;'},
    {name: 'should accept a button that closes a dialog', code: 'export const b = <button type="button" commandfor="ask" command="close">Cancel</button>;'},
    {name: 'should accept a button that opens nothing', code: 'export const b = <button type="button">Go</button>;'},
    {name: 'should accept a square that only sometimes opens a dialog, which takes the focus itself', code: 'export const b = <button type="button" command={asks ? \'show-modal\' : undefined}/>;'}
  ],
  invalid: [
    {name: 'should refuse a button that opens a dialog', code: 'export const b = <button type="button" commandfor="ask" command="show-modal">Sign in</button>;', errors: [{messageId: 'unfocused'}]},
    {name: 'should refuse a button whose command is written in braces', code: 'export const b = <button type="button" commandfor="ask" command={\'show-modal\'}>Sign in</button>;', errors: [{messageId: 'unfocused'}]}
  ]
});
